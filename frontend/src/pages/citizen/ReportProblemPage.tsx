import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Clock,
  Crosshair,
  ImagePlus,
  MapPin,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { CITIZEN_NAV_ITEMS } from './CitizenDashboard';
import { MapView } from '../../components/MapView';
import { CameraCaptureModal } from '../../components/CameraCaptureModal';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useAuth } from '../../context/AuthContext';
import {
  citizenApi,
  extractErrorMessage,
  publicApi,
  type GeocodeResult,
} from '../../services/api';
import { COMPLAINT_CATEGORIES, type Complaint } from '../../types';

function formatLocalDateTimeInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const ReportProblemPage: React.FC = () => {
  const { user } = useAuth();
  const { loading: gpsLoading, error: gpsError, captureLocation } = useGeolocation();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [villageName, setVillageName] = useState(user?.villageName || '');
  const [locationAddress, setLocationAddress] = useState('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [pincodeQuery, setPincodeQuery] = useState('');
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [locationResults, setLocationResults] = useState<GeocodeResult[]>([]);
  const [selectedAddressInfo, setSelectedAddressInfo] = useState<GeocodeResult | null>(null);
  const [locationSearchError, setLocationSearchError] = useState<string | null>(null);
  const [reportedAt, setReportedAt] = useState(() => formatLocalDateTimeInput(new Date()));

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdComplaint, setCreatedComplaint] = useState<Complaint | null>(null);

  const handleFileSelected = (file: File | null) => {
    setError(null);
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setError('Only JPG, JPEG, PNG, and WEBP image files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const applyGeocodeResult = (res: GeocodeResult) => {
    setLatitude(String(Number(res.latitude.toFixed(6))));
    setLongitude(String(Number(res.longitude.toFixed(6))));
    setSelectedAddressInfo(res);
    setLocationAddress(res.displayName);
    if (res.villageOrArea) {
      setVillageName(res.villageOrArea);
    }
  };

  const handlePincodeSearch = async () => {
    const q = pincodeQuery.trim();
    if (!q) {
      setLocationSearchError('Please enter a 6-digit pincode (e.g. 583129) or village name.');
      return;
    }
    setSearchingLocation(true);
    setLocationSearchError(null);
    setLocationResults([]);
    try {
      const results = await publicApi.geocode(q);
      if (results.length === 0) {
        setLocationSearchError(
          `No location found for "${q}". Try entering "Village Name, Pincode" or click directly on the map.`
        );
      } else {
        setLocationResults(results);
        applyGeocodeResult(results[0]);
      }
    } catch (err) {
      setLocationSearchError(extractErrorMessage(err));
    } finally {
      setSearchingLocation(false);
    }
  };

  const handleReverseLookup = async (lat: number, lng: number) => {
    setLatitude(String(lat));
    setLongitude(String(lng));
    try {
      const rev = await publicApi.reverseGeocode(lat, lng);
      setSelectedAddressInfo(rev);
      if (rev.displayName && !rev.displayName.startsWith('Coordinates:')) {
        setLocationAddress(rev.displayName);
      }
      if (rev.villageOrArea && !villageName.trim()) {
        setVillageName(rev.villageOrArea);
      }
    } catch {
      // keep coordinates even if reverse lookup fails
    }
  };

  const handleCaptureGps = async () => {
    try {
      const coords = await captureLocation();
      await handleReverseLookup(coords.latitude, coords.longitude);
    } catch {
      // hook already exposes readable gpsError
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim() || !villageName.trim()) {
      setError('Please fill in Complaint Title, Description, and Village Name.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('villageName', villageName.trim());
    if (locationAddress.trim()) formData.append('locationAddress', locationAddress.trim());
    if (latitude.trim()) formData.append('latitude', latitude.trim());
    if (longitude.trim()) formData.append('longitude', longitude.trim());
    if (reportedAt) formData.append('reportedAt', `${reportedAt}:00`);
    if (photoFile) formData.append('photo', photoFile);

    setSubmitting(true);
    try {
      const created = await citizenApi.submitComplaint(formData);
      setCreatedComplaint(created);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const parsedLat = latitude ? Number(latitude) : null;
  const parsedLng = longitude ? Number(longitude) : null;

  return (
    <DashboardLayout
      portalTitle="Report a Village Problem"
      portalSubtitle="Attach a live photo and GPS coordinates for rapid Gram Panchayat resolution."
      navItems={CITIZEN_NAV_ITEMS}
    >
      {createdComplaint ? (
        <div className="mx-auto max-w-2xl glass-card p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-gov-green">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gov-green">
              Grievance Registered Successfully
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-gov-navy">
              Thank You, {user?.fullName}!
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Your complaint has been saved to the Gram Panchayat database. Save your unique Complaint ID below to track live progress.
            </p>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-gov-green bg-emerald-50/70 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Unique Complaint ID
            </div>
            <div className="mt-1 font-display text-3xl font-extrabold tracking-wider text-gov-navy">
              {createdComplaint.complaintCode}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/track?id=${encodeURIComponent(createdComplaint.complaintCode)}`}
              className="btn-primary"
            >
              Track This Complaint
            </Link>
            <Link to="/citizen/dashboard" className="btn-outline">
              Go to My Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedComplaint(null);
                setTitle('');
                setDescription('');
                setLocationAddress('');
                setPhotoFile(null);
                setPhotoPreview(null);
                setReportedAt(formatLocalDateTimeInput(new Date()));
              }}
              className="btn-green"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Details */}
            <div className="lg:col-span-7 glass-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-gov-navy border-b border-slate-200 pb-3">
                1. Problem Details
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complaint Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep potholes near Primary School road"
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Village Name *
                  </label>
                  <input
                    type="text"
                    value={villageName}
                    onChange={(e) => setVillageName(e.target.value)}
                    placeholder="Enter village name"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the severity, landmark, and impact on villagers..."
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Landmark / Street Location
                  </label>
                  <input
                    type="text"
                    value={locationAddress}
                    onChange={(e) => setLocationAddress(e.target.value)}
                    placeholder="e.g. Near Dairy Booth, Ward 3"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                    <Clock className="h-3.5 w-3.5 text-gov-blue" />
                    Date and Time (Automatic)
                  </label>
                  <input
                    type="datetime-local"
                    value={reportedAt}
                    onChange={(e) => setReportedAt(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Right Photo & Camera */}
            <div className="lg:col-span-5 glass-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-gov-navy border-b border-slate-200 pb-3">
                2. Problem Photo Evidence
              </h2>

              <div className="flex flex-wrap gap-2.5">
                <label className="btn-outline cursor-pointer flex-1">
                  <ImagePlus className="h-4 w-4 text-gov-blue" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files?.[0] || null)}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="btn-primary flex-1"
                >
                  <Camera className="h-4 w-4" />
                  Use Camera
                </button>
              </div>

              <div className="aspect-[16/10] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden relative">
                {photoPreview ? (
                  <>
                    <img
                      src={photoPreview}
                      alt="Problem preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleFileSelected(null)}
                      className="absolute right-2 top-2 rounded-lg bg-rose-600 p-2 text-white shadow hover:bg-rose-700"
                      title="Remove image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-4 text-xs text-slate-500 space-y-1">
                    <ImagePlus className="mx-auto h-8 w-8 text-slate-400" />
                    <div className="font-semibold">Image preview will appear here</div>
                    <div>Max size: 5 MB (JPG, PNG, WEBP)</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* GPS Location Section */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-gov-navy">
                  3. GPS Location Capture
                </h2>
                <p className="text-xs text-slate-500">
                  Capture your current GPS coordinates or click directly on the map.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCaptureGps}
                disabled={gpsLoading}
                className="btn-green"
              >
                <Crosshair className="h-4 w-4" />
                {gpsLoading ? 'Capturing GPS...' : 'Capture Current GPS Location'}
              </button>
            </div>

            {gpsError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                {gpsError}
              </div>
            )}

            {/* Pincode & Area Search */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-gov-navy">
                Search by Pincode or Village / Area Name
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={pincodeQuery}
                    onChange={(e) => setPincodeQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handlePincodeSearch();
                      }
                    }}
                    placeholder="Enter 6-digit Pincode (e.g. 583129) or Village + Pincode (e.g. Daroji 583129)"
                    className="input-field pl-10"
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePincodeSearch}
                  disabled={searchingLocation}
                  className="btn-primary whitespace-nowrap"
                >
                  <Search className="h-4 w-4" />
                  {searchingLocation ? 'Searching...' : 'Search Pincode'}
                </button>
              </div>

              {locationSearchError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {locationSearchError}
                </div>
              )}

              {selectedAddressInfo && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5 space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-gov-green shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <div className="font-bold text-gov-navy">Resolved Map Address</div>
                      <div className="text-slate-700 font-medium">
                        {selectedAddressInfo.displayName}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                        {selectedAddressInfo.villageOrArea && (
                          <span><strong>Area/Village:</strong> {selectedAddressInfo.villageOrArea}</span>
                        )}
                        {selectedAddressInfo.taluk && (
                          <span><strong>Taluk/Block:</strong> {selectedAddressInfo.taluk}</span>
                        )}
                        {selectedAddressInfo.district && (
                          <span><strong>District:</strong> {selectedAddressInfo.district}</span>
                        )}
                        {selectedAddressInfo.state && (
                          <span><strong>State:</strong> {selectedAddressInfo.state}</span>
                        )}
                        {selectedAddressInfo.pincode && (
                          <span><strong>Pincode:</strong> {selectedAddressInfo.pincode}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {selectedAddressInfo.postOffices && selectedAddressInfo.postOffices.length > 1 && (
                    <div className="pt-1 border-t border-emerald-200/70">
                      <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                        Villages / Post Offices under Pincode {selectedAddressInfo.pincode} (click to select):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedAddressInfo.postOffices.map((po) => (
                          <button
                            key={po}
                            type="button"
                            onClick={() => {
                              setVillageName(po);
                              setPincodeQuery(`${po} ${selectedAddressInfo.pincode || ''}`.trim());
                              publicApi
                                .geocode(
                                  `${po}, ${selectedAddressInfo.district || ''}, ${selectedAddressInfo.state || ''}`
                                )
                                .then((res) => {
                                  if (res.length > 0) {
                                    applyGeocodeResult({
                                      ...res[0],
                                      pincode: selectedAddressInfo.pincode,
                                      villageOrArea: po,
                                      postOffices: selectedAddressInfo.postOffices,
                                      displayName: `${po}, ${selectedAddressInfo.district || ''}, ${selectedAddressInfo.state || ''} - ${selectedAddressInfo.pincode || ''}`,
                                    });
                                  }
                                })
                                .catch(() => {});
                            }}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition ${
                              villageName.toLowerCase() === po.toLowerCase()
                                ? 'bg-gov-green text-white border-gov-green'
                                : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {po}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {locationResults.length > 1 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Other matching results:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {locationResults.slice(0, 4).map((r, i) => (
                      <button
                        key={`${r.latitude}-${r.longitude}-${i}`}
                        type="button"
                        onClick={() => applyGeocodeResult(r)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 hover:border-gov-blue hover:bg-blue-50 transition text-left"
                      >
                        {r.displayName}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g. 15.849700"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g. 74.497700"
                  className="input-field"
                />
              </div>
            </div>

            <MapView
              latitude={parsedLat}
              longitude={parsedLng}
              interactive
              label={selectedAddressInfo?.displayName || locationAddress || 'Selected Problem Location'}
              height="280px"
              onSelectLocation={(lat, lng) => {
                handleReverseLookup(lat, lng);
              }}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Link to="/citizen/dashboard" className="btn-outline">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btn-green px-8 py-3">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      )}

      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(file) => handleFileSelected(file)}
      />
    </DashboardLayout>
  );
};
