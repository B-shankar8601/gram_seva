import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Construction,
  Droplets,
  FileSearch,
  Globe,
  LampFloor,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Waves,
  Wrench,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import {
  HeroAnimatedHeading,
  AnimatedSectionHeading,
} from '../components/AnimatedHeading';
import { publicApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

import roadImg from '../assets/images/road-damage.jpg';
import waterImg from '../assets/images/water-leakage.jpg';
import garbageImg from '../assets/images/garbage-problem.jpg';
import drainageImg from '../assets/images/drainage-problem.jpg';
import streetlightImg from '../assets/images/streetlight-problem.jpg';

const VILLAGE_SHOWCASE = [
  {
    title: 'Road Damage & Potholes',
    category: 'Damaged Roads',
    desc: 'Report broken village roads, potholes, and damaged culverts with exact GPS coordinates.',
    image: roadImg,
    badge: 'Public Works',
  },
  {
    title: 'Water Pipeline Leakage',
    category: 'Water Leakage',
    desc: 'Alert Panchayat water technicians immediately to prevent clean water wastage and pipe bursts.',
    image: waterImg,
    badge: 'Water Supply',
  },
  {
    title: 'Garbage & Waste Dumping',
    category: 'Garbage Dumping',
    desc: 'Flag uncollected waste piles and overflowing bins for prompt sanitation clearance.',
    image: garbageImg,
    badge: 'Swachh Gram',
  },
  {
    title: 'Blocked Drainage Channels',
    category: 'Blocked Drainage',
    desc: 'Request desilting and repair of clogged storm drains before monsoon waterlogging occurs.',
    image: drainageImg,
    badge: 'Drainage Care',
  },
  {
    title: 'Streetlight Faults',
    category: 'Streetlight Problems',
    desc: 'Report non-functional village LED streetlights to keep rural lanes safe at night.',
    image: streetlightImg,
    badge: 'Rural Electrification',
  },
];

const SERVICES = [
  { title: 'Damaged Roads', icon: Construction, desc: 'Potholes, washed-out lanes, and approach road repairs.' },
  { title: 'Water Leakage', icon: Droplets, desc: 'Broken supply mains, valve leaks, and wastage control.' },
  { title: 'Blocked Drainage', icon: Waves, desc: 'Drain cleaning, silt removal, and stormwater flow.' },
  { title: 'Garbage Dumping', icon: Trash2, desc: 'Door-to-door waste collection & roadside cleanup.' },
  { title: 'Streetlight Problems', icon: LampFloor, desc: 'Faulty LED poles, timers, and dark lane restoration.' },
  { title: 'Drinking Water Problems', icon: Droplets, desc: 'Handpump repairs, overhead tanks & water quality.' },
  { title: 'Public Sanitation', icon: Sparkles, desc: 'Community toilets, school hygiene & public cleaning.' },
  { title: 'Other Issues', icon: Wrench, desc: 'Community halls, Panchayat assets & local civic needs.' },
];

export const LandingPage: React.FC<{ ready?: boolean }> = ({ ready = true }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const [stats, setStats] = useState({
    totalComplaints: 0,
    resolvedComplaints: 0,
    inProgressComplaints: 0,
  });

  useEffect(() => {
    publicApi
      .getSummaryStats()
      .then(setStats)
      .catch(() => {});
  }, []);

  const dashboardRoute =
    user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'STAFF'
      ? '/staff/dashboard'
      : '/citizen/dashboard';

  const handleReportClick = () => {
    if (isAuthenticated && user?.role === 'CITIZEN') {
      navigate('/citizen/report');
    } else {
      navigate('/login?redirect=/citizen/report');
    }
  };

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    navigate(`/track?id=${encodeURIComponent(trackCode.trim())}`);
  };

  return (
    <div className="min-h-screen bg-gov-surface text-slate-800">
      {/* Top Government Ribbon */}
      <div className="gov-tricolor-bar h-1.5 w-full" />
      <div className="bg-gov-navy text-white/90 text-xs py-1.5 px-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">
            Digital Gram Panchayat Civic Redressal Portal • Ministry of Rural Governance Initiative
          </span>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="hover:text-emerald-300 transition">
              Admin Portal
            </Link>
            <Link to="/staff/login" className="hover:text-emerald-300 transition">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link to="/">
              <Logo />
            </Link>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
              <a href="#home" className="hover:text-gov-green transition">Home</a>
              <a href="#about" className="hover:text-gov-green transition">About Us</a>
              <a href="#services" className="hover:text-gov-green transition">Services</a>
              <a href="#how-it-works" className="hover:text-gov-green transition">How It Works</a>
              <a href="#contact" className="hover:text-gov-green transition">Contact</a>
              <Link to="/track" className="text-gov-blue hover:text-gov-green transition">
                Track Complaint
              </Link>
            </nav>

            <div className="hidden lg:flex items-center gap-2.5">
              {isAuthenticated ? (
                <Link to={dashboardRoute} className="btn-green">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-outline !py-2">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary !py-2">
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700"
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
              <a href="#home" onClick={() => setMobileMenu(false)} className="py-1">Home</a>
              <a href="#about" onClick={() => setMobileMenu(false)} className="py-1">About Us</a>
              <a href="#services" onClick={() => setMobileMenu(false)} className="py-1">Services</a>
              <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="py-1">How It Works</a>
              <a href="#contact" onClick={() => setMobileMenu(false)} className="py-1">Contact</a>
              <Link to="/track" onClick={() => setMobileMenu(false)} className="py-1 text-gov-blue">
                Track Complaint
              </Link>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              {isAuthenticated ? (
                <Link to={dashboardRoute} className="btn-green w-full">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-outline flex-1">Login</Link>
                  <Link to="/register" className="btn-primary flex-1">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden gov-gradient text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #4ADE80 0%, transparent 45%), radial-gradient(circle at 85% 70%, #60A5FA 0%, transparent 45%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Official Smart Village Grievance Portal
              </div>

              <HeroAnimatedHeading ready={ready} />

              <p className="max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed">
                Report village problems easily. Track complaints. Make your village better.
                Capture live photos with GPS location and follow transparent resolution from submission to completion.
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={handleReportClick}
                  className="inline-flex items-center gap-2 rounded-xl bg-gov-emerald px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg hover:bg-emerald-500 transition"
                >
                  <Camera className="h-5 w-5" />
                  Report a Problem
                </button>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-6 py-3.5 text-sm sm:text-base font-bold text-white backdrop-blur-md hover:bg-white/25 transition"
                >
                  <FileSearch className="h-5 w-5" />
                  Track Complaint
                </Link>
              </div>

              {/* Live Stats Strip */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                  <div className="font-display text-2xl font-extrabold">{stats.totalComplaints}</div>
                  <div className="text-[11px] text-slate-200">Total Reported</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                  <div className="font-display text-2xl font-extrabold text-amber-300">
                    {stats.inProgressComplaints}
                  </div>
                  <div className="text-[11px] text-slate-200">Work in Progress</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                  <div className="font-display text-2xl font-extrabold text-emerald-300">
                    {stats.resolvedComplaints}
                  </div>
                  <div className="text-[11px] text-slate-200">Issues Resolved</div>
                </div>
              </div>
            </motion.div>

            {/* Quick Track & Portal Access Glass Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-white/20 bg-white/95 p-6 sm:p-7 text-slate-800 shadow-2xl backdrop-blur-md space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gov-green">
                    Instant Status Lookup
                  </span>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-gov-navy">
                    Track Your Complaint Status
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter your unique Complaint ID (e.g., <span className="font-semibold text-gov-blue">GPS-2026-1001</span>) to view live progress &amp; Before/After photos.
                  </p>
                </div>

                <form onSubmit={handleQuickTrack} className="space-y-3">
                  <input
                    type="text"
                    value={trackCode}
                    onChange={(e) => setTrackCode(e.target.value)}
                    placeholder="Enter Complaint ID (e.g. GPS-2026-1001)"
                    className="input-field"
                  />
                  <button type="submit" className="btn-primary w-full py-3">
                    <FileSearch className="h-4 w-4" />
                    Check Live Status
                  </button>
                </form>

                <div className="border-t border-slate-200 pt-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Role-Based Portals
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      to="/login"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-gov-navy hover:border-gov-green hover:bg-emerald-50 transition"
                    >
                      Citizen
                    </Link>
                    <Link
                      to="/admin/login"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-gov-navy hover:border-gov-blue hover:bg-blue-50 transition"
                    >
                      Admin
                    </Link>
                    <Link
                      to="/staff/login"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-gov-navy hover:border-gov-green hover:bg-emerald-50 transition"
                    >
                      Staff
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Village Problems Photo Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <AnimatedSectionHeading
            eyebrow="Ground-Level Civic Issues"
            title="Problems You Can Report Digitally"
          />
          <p className="mt-3 text-center max-w-2xl mx-auto text-sm text-slate-600">
            Snap a photo directly from your village street and attach GPS coordinates for immediate Panchayat action.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {VILLAGE_SHOWCASE.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="glass-card overflow-hidden group hover:shadow-gov transition"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute left-3 top-3 rounded-full bg-gov-navy/85 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-white">
                  {item.badge}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-gov-navy">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Call to action 6th card */}
          <div className="rounded-2xl gov-gradient p-6 text-white flex flex-col justify-between shadow-gov">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                <MapPin className="h-3.5 w-3.5" />
                GPS Enabled Reporting
              </span>
              <h3 className="mt-4 font-display text-2xl font-extrabold">
                See an issue in your ward?
              </h3>
              <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                Don&apos;t wait for weekly office visits. Submit your grievance in under 60 seconds and receive real-time status notifications.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReportClick}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-gov-navy hover:bg-emerald-50 transition"
            >
              Submit Complaint Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="bg-white border-y border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <AnimatedSectionHeading
              eyebrow="About Gram Panchayat Seva"
              title="Bridging Villages and Panchayat Governance Digitally"
              align="left"
            />
            <p className="text-slate-600 leading-relaxed">
              Gram Panchayat Seva is a smart rural civic problem reporting and resolution platform built to empower villagers with a transparent, accountable digital voice. Every complaint receives a unique tracking ID, geo-tagged location pin, and verified Before &amp; After photographic proof.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                { title: '100% Transparent Audit', desc: 'Complete status timeline from submission to resolution.' },
                { title: 'Geo-Tagged Accuracy', desc: 'Automatic GPS & OpenStreetMap verification.' },
                { title: 'Before & After Evidence', desc: 'Original and post-repair photos preserved separately.' },
                { title: 'Role-Secured Workflow', desc: 'Dedicated Citizen, Admin & Field Staff portals.' },
              ].map((feat) => (
                <div key={feat.title} className="rounded-xl border border-slate-200 bg-gov-surface p-4">
                  <div className="flex items-center gap-2 font-bold text-sm text-gov-navy">
                    <CheckCircle2 className="h-4 w-4 text-gov-green" />
                    {feat.title}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 sm:p-8 bg-gradient-to-br from-gov-navy to-gov-blue text-white border-none">
            <h3 className="font-display text-xl font-bold text-emerald-300">
              Key Benefits for Rural Communities
            </h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Users className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="block text-white">For Villagers &amp; Citizens</strong>
                  Report local civic faults anytime from mobile or desktop without paperwork or middlemen.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="block text-white">For Panchayat Administrators</strong>
                  Monitor ward-wise grievances, assign technicians, analyze category trends, and export PDF reports.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <UserCheck className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="block text-white">For Field Staff</strong>
                  Navigate directly to complaint GPS locations, update repair progress, and upload post-repair evidence.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <AnimatedSectionHeading
            eyebrow="Our Civic Services"
            title="8 Core Village Service Categories"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.title}
                className="glass-card p-5 hover:border-gov-green/50 hover:shadow-gov transition"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gov-navy/10 text-gov-navy">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-gov-navy">
                  {srv.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {srv.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <AnimatedSectionHeading
              eyebrow="Simple 4-Step Process"
              title="How Gram Panchayat Seva Works"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Register & Report',
                desc: 'Citizen uploads or captures a problem photo with automatic GPS coordinates.',
                icon: Camera,
              },
              {
                step: '02',
                title: 'Admin Review & Assign',
                desc: 'Panchayat Admin verifies the complaint and assigns the right field technician.',
                icon: ClipboardCheck,
              },
              {
                step: '03',
                title: 'Field Repair & Proof',
                desc: 'Assigned staff resolves the issue on site and uploads an After-Repair photo.',
                icon: Wrench,
              },
              {
                step: '04',
                title: 'Before & After Tracking',
                desc: 'Citizen tracks every milestone by Complaint ID and reviews visual proof.',
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative rounded-2xl border border-slate-200 bg-gov-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-extrabold text-gov-green/30">
                      {item.step}
                    </span>
                    <div className="rounded-xl bg-gov-green/10 p-2.5 text-gov-green">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-gov-navy">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-3">
            <AnimatedSectionHeading
              eyebrow="Contact Panchayat Office"
              title="Need Assistance?"
              align="left"
            />
            <p className="text-sm text-slate-600">
              Reach out to the Gram Panchayat Seva Kendra helpdesk during office hours (9:30 AM – 5:30 PM).
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <Phone className="h-5 w-5 text-gov-green" />
              <div className="text-xs font-bold uppercase text-slate-400">Helpline</div>
              <div className="text-sm font-bold text-gov-navy">1800-112-4500</div>
              <div className="text-xs text-slate-500">Toll-Free Village Support</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <Mail className="h-5 w-5 text-gov-blue" />
              <div className="text-xs font-bold uppercase text-slate-400">Official Email</div>
              <div className="text-sm font-bold text-gov-navy">helpdesk@gramseva.gov.in</div>
              <div className="text-xs text-slate-500">24-hour response SLA</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <Globe className="h-5 w-5 text-gov-green" />
              <div className="text-xs font-bold uppercase text-slate-400">Office Address</div>
              <div className="text-sm font-bold text-gov-navy">Panchayat Bhavan Kendra</div>
              <div className="text-xs text-slate-500">Main Gram Road, Block HQ</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gov-navy text-slate-300 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <Logo variant="light" />
            <div className="flex flex-wrap gap-5 text-xs font-semibold">
              <Link to="/track" className="hover:text-emerald-300 transition">Track Complaint</Link>
              <Link to="/register" className="hover:text-emerald-300 transition">Citizen Registration</Link>
              <Link to="/login" className="hover:text-emerald-300 transition">Citizen Login</Link>
              <Link to="/admin/login" className="hover:text-emerald-300 transition">Admin Login</Link>
              <Link to="/staff/login" className="hover:text-emerald-300 transition">Staff Login</Link>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <span>&copy; {new Date().getFullYear()} Gram Panchayat Seva — Smart Village Problem Reporting &amp; Resolution System.</span>
            <span>Empowering Rural Governance Digitally</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
