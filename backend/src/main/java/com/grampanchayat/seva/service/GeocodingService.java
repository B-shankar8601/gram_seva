package com.grampanchayat.seva.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class GeocodingService {

    private static final Pattern PINCODE_PATTERN = Pattern.compile("\\b(\\d{6})\\b");
    private static final String USER_AGENT = "GramPanchayatSeva/1.0 (civic-portal)";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GeocodingService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(6))
                .build();
    }

    public record GeocodeResult(
            String displayName,
            double latitude,
            double longitude,
            String pincode,
            String villageOrArea,
            String taluk,
            String district,
            String state,
            List<String> postOffices
    ) {}

    public List<GeocodeResult> searchLocation(String rawQuery) {
        if (rawQuery == null || rawQuery.isBlank()) {
            throw new IllegalArgumentException("Please enter a pincode or village/address to search.");
        }
        String query = rawQuery.trim();
        Matcher matcher = PINCODE_PATTERN.matcher(query);

        if (matcher.find()) {
            String pincode = matcher.group(1);
            return searchByPincodeAndQuery(pincode, query);
        }

        return queryNominatimFreeText(query, null, List.of());
    }

    public GeocodeResult reverseGeocode(double lat, double lon) {
        String url = String.format(
                Locale.US,
                "https://nominatim.openstreetmap.org/reverse?lat=%.6f&lon=%.6f&format=json&addressdetails=1",
                lat, lon
        );
        JsonNode root = fetchJson(url);
        if (root == null || root.has("error") || !root.has("display_name")) {
            return new GeocodeResult(
                    String.format(Locale.US, "Coordinates: %.6f, %.6f", lat, lon),
                    lat, lon, null, null, null, null, null, List.of()
            );
        }
        JsonNode addr = root.path("address");
        String village = firstNonBlank(
                addr.path("village").asText(null),
                addr.path("town").asText(null),
                addr.path("suburb").asText(null),
                addr.path("hamlet").asText(null),
                addr.path("city").asText(null)
        );
        String taluk = firstNonBlank(
                addr.path("county").asText(null),
                addr.path("state_district").asText(null)
        );
        String district = firstNonBlank(
                addr.path("state_district").asText(null),
                addr.path("county").asText(null)
        );
        String state = addr.path("state").asText(null);
        String postcode = addr.path("postcode").asText(null);

        return new GeocodeResult(
                root.path("display_name").asText(),
                lat,
                lon,
                postcode,
                village,
                taluk,
                district,
                state,
                List.of()
        );
    }

    private List<GeocodeResult> searchByPincodeAndQuery(String pincode, String originalQuery) {
        PostalLookup postal = lookupIndiaPostPincode(pincode);

        // 1. If user provided extra words (e.g. "daroji 583129"), try full query first
        String stripped = originalQuery.replace(pincode, "").trim();
        if (!stripped.isBlank()) {
            List<GeocodeResult> combined = queryNominatimFreeText(
                    stripped + ", " + (postal != null ? postal.district + ", " + postal.state : pincode),
                    pincode,
                    postal != null ? postal.postOffices : List.of()
            );
            if (!combined.isEmpty()) {
                return enrichWithPostal(combined, postal, pincode);
            }
        }

        // 2. Try Nominatim postalcode lookup in India
        String postalUrl = "https://nominatim.openstreetmap.org/search?postalcode="
                + encode(pincode) + "&countrycodes=in&format=json&addressdetails=1&limit=5";
        List<GeocodeResult> nominatimByPin = parseNominatimArray(
                fetchJson(postalUrl),
                pincode,
                postal != null ? postal.postOffices : List.of()
        );
        if (!nominatimByPin.isEmpty()) {
            return enrichWithPostal(nominatimByPin, postal, pincode);
        }

        // 3. Fallback: geocode using India Post primary post office + district + state
        if (postal != null && !postal.postOffices.isEmpty()) {
            String primaryArea = postal.postOffices.get(0);
            List<GeocodeResult> byOffice = queryNominatimFreeText(
                    primaryArea + ", " + postal.district + ", " + postal.state,
                    pincode,
                    postal.postOffices
            );
            if (!byOffice.isEmpty()) {
                return enrichWithPostal(byOffice, postal, pincode);
            }
            if (postal.block != null && !postal.block.isBlank() && !"NA".equalsIgnoreCase(postal.block)) {
                List<GeocodeResult> byBlock = queryNominatimFreeText(
                        postal.block + ", " + postal.district + ", " + postal.state,
                        pincode,
                        postal.postOffices
                );
                if (!byBlock.isEmpty()) {
                    return enrichWithPostal(byBlock, postal, pincode);
                }
            }
            List<GeocodeResult> byDistrict = queryNominatimFreeText(
                    postal.district + ", " + postal.state,
                    pincode,
                    postal.postOffices
            );
            if (!byDistrict.isEmpty()) {
                return enrichWithPostal(byDistrict, postal, pincode);
            }
        }

        return List.of();
    }

    private List<GeocodeResult> enrichWithPostal(List<GeocodeResult> results, PostalLookup postal, String pincode) {
        if (postal == null) return results;
        List<GeocodeResult> enriched = new ArrayList<>();
        for (GeocodeResult r : results) {
            String area = firstNonBlank(r.villageOrArea(), postal.postOffices.isEmpty() ? null : postal.postOffices.get(0));
            String district = firstNonBlank(r.district(), postal.district);
            String state = firstNonBlank(r.state(), postal.state);
            String display = postal.postOffices.isEmpty()
                    ? r.displayName()
                    : String.join(", ", postal.postOffices.get(0),
                            postal.block != null && !"NA".equalsIgnoreCase(postal.block) ? postal.block : "",
                            postal.district, postal.state + " - " + pincode)
                    .replace(", , ", ", ");
            enriched.add(new GeocodeResult(
                    display,
                    r.latitude(),
                    r.longitude(),
                    pincode,
                    area,
                    postal.block,
                    district,
                    state,
                    postal.postOffices
            ));
        }
        return enriched;
    }

    private List<GeocodeResult> queryNominatimFreeText(String q, String pincode, List<String> postOffices) {
        String url = "https://nominatim.openstreetmap.org/search?q="
                + encode(q) + "&countrycodes=in&format=json&addressdetails=1&limit=5";
        return parseNominatimArray(fetchJson(url), pincode, postOffices);
    }

    private List<GeocodeResult> parseNominatimArray(JsonNode arr, String fallbackPin, List<String> postOffices) {
        if (arr == null || !arr.isArray()) return List.of();
        List<GeocodeResult> out = new ArrayList<>();
        for (JsonNode item : arr) {
            if (!item.has("lat") || !item.has("lon")) continue;
            double lat = item.path("lat").asDouble();
            double lon = item.path("lon").asDouble();
            JsonNode addr = item.path("address");
            String village = firstNonBlank(
                    addr.path("village").asText(null),
                    addr.path("town").asText(null),
                    addr.path("suburb").asText(null),
                    addr.path("city").asText(null),
                    addr.path("county").asText(null)
            );
            String district = firstNonBlank(
                    addr.path("state_district").asText(null),
                    addr.path("county").asText(null)
            );
            String state = addr.path("state").asText(null);
            String pin = firstNonBlank(addr.path("postcode").asText(null), fallbackPin);
            out.add(new GeocodeResult(
                    item.path("display_name").asText(),
                    lat,
                    lon,
                    pin,
                    village,
                    addr.path("county").asText(null),
                    district,
                    state,
                    postOffices
            ));
        }
        return out;
    }

    private PostalLookup lookupIndiaPostPincode(String pincode) {
        JsonNode root = fetchJson("https://api.postalpincode.in/pincode/" + encode(pincode));
        if (root == null || !root.isArray() || root.isEmpty()) return null;
        JsonNode first = root.get(0);
        if (!"Success".equalsIgnoreCase(first.path("Status").asText())) return null;
        JsonNode offices = first.path("PostOffice");
        if (!offices.isArray() || offices.isEmpty()) return null;

        List<String> names = new ArrayList<>();
        String block = null;
        String district = null;
        String state = null;
        for (JsonNode po : offices) {
            String name = po.path("Name").asText("");
            if (!name.isBlank()) names.add(name);
            if (block == null) block = po.path("Block").asText(null);
            if (district == null) district = po.path("District").asText(null);
            if (state == null) state = po.path("State").asText(null);
        }
        return new PostalLookup(names, block, district, state);
    }

    private JsonNode fetchJson(String url) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(8))
                    .header("User-Agent", USER_AGENT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                return objectMapper.readTree(res.body());
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private String encode(String v) {
        return URLEncoder.encode(v, StandardCharsets.UTF_8);
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }

    private record PostalLookup(List<String> postOffices, String block, String district, String state) {}
}
