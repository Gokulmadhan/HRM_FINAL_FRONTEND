// HRMDashboard.tsx
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination, Autoplay } from "swiper/modules";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  FaClock,
  FaSignInAlt,
  FaSignOutAlt,
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaInstagram,
} from "react-icons/fa";

import announcementImage from "../../Assets/announcement.png";
import attendance from "../../Assets/attendance.png";
import cake from "../../Assets/cake.png";
import profile from "../../Assets/unnamed.png";
import vision from "../../Assets/visionmission.png";
import logo from "../../Assets/logo.webp.png";
import report from "../../Assets/report.jpeg";
import { environment } from "../../environments/environment";

export const HRMDashboard: React.FC = () => {
  const announcements = [
    {
      title: "Company Town Hall",
      description: "Join the town hall meeting on Jan 30th at 3 PM to discuss company updates.",
    },
    {
      title: "Performance Reviews",
      description: "Submit your performance reviews to the HR portal by Feb 15th.",
    },
    {
      title: "Health Insurance Updates",
      description: "New health insurance policy details are available. Check the HR portal for more info.",
    },
  ];

  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);
  const [checkOutMessage, setCheckOutMessage] = useState<string | null>(null);

  const { currentUser } = useSelector(
    (state: { userAuth: { isAuthenticated: boolean; currentUser: any } }) => state.userAuth
  );
  const employee_id = currentUser.user.employee_id;

  const handleCheckIn = () => {
    if (checkInTime) {
      setCheckInMessage("You have already checked in today.");
    } else {
      const checkIn = new Date().toLocaleTimeString();
      setCheckInTime(checkIn);
      setCheckInMessage(null);
      axios
        .post(`${environment.apiPort}/attendance/mark-check-in`, {
          data: checkIn,
          employee_id,
        })
        .then((res) => console.log(res.data))
        .catch((err) => console.error("Check-in error:", err));
    }
  };

  const handleCheckOut = () => {
    if (checkOutTime) {
      setCheckOutMessage("You have already checked out today.");
    } else {
      const checkOut = new Date().toLocaleTimeString();
      setCheckOutTime(checkOut);
      setCheckOutMessage(null);
      axios
        .patch(`${environment.apiPort}/attendance/mark-check-out`, {
          data: checkOut,
          employee_id,
        })
        .then((res) => console.log(res.data))
        .catch((err) => console.error("Check-out error:", err));
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full min-h-screen p-6 bg-gradient-to-br from-gray-50 via-white to-gray-100 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold text-emerald-700">Welcome to HRM Portal</h1>
          <p className="text-gray-500">Empowering your employee experience</p>
        </div>
        <div className="text-xl font-semibold text-emerald-600">
          <FaClock className="inline mr-2" />
          {currentTime.toLocaleTimeString()}
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Announcements */}
        <div className="bg-white rounded-xl p-4 shadow-lg border border-emerald-100">
          <h2 className="text-xl font-bold text-emerald-600 mb-3">📢 HR Announcements</h2>
          <Swiper
            modules={[Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            autoplay={{ delay: 4000 }}
            pagination={{ clickable: true }}
          >
            {announcements.map((a, i) => (
              <SwiperSlide key={i}>
                <div className="bg-emerald-50 p-4 rounded-lg border-l-4 border-emerald-500">
                  <h3 className="text-md font-bold text-emerald-700">{a.title}</h3>
                  <p className="text-sm text-gray-600 mt-2">{a.description}</p>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Attendance */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100 text-center">
          <h2 className="text-xl font-bold text-emerald-600 mb-4">🕒 Attendance</h2>
          <img src={attendance} className="w-36 h-24 mx-auto mb-4" />
          <div className="flex justify-center gap-4 mb-4">
            <button
              onClick={handleCheckIn}
              className="bg-emerald-500 text-white px-5 py-2 rounded-lg shadow hover:bg-emerald-600 transition"
            >
              <FaSignInAlt className="inline mr-2" />
              Check In
            </button>
            <button
              onClick={handleCheckOut}
              className="bg-red-500 text-white px-5 py-2 rounded-lg shadow hover:bg-red-600 transition"
            >
              <FaSignOutAlt className="inline mr-2" />
              Check Out
            </button>
          </div>
          {checkInTime && <p className="text-sm text-emerald-600">✔️ Checked in at: {checkInTime}</p>}
          {checkOutTime && <p className="text-sm text-red-600">✔️ Checked out at: {checkOutTime}</p>}
          {checkInMessage && <p className="text-sm text-gray-700 mt-2">{checkInMessage}</p>}
          {checkOutMessage && <p className="text-sm text-gray-700 mt-2">{checkOutMessage}</p>}
        </div>

        {/* Calendar */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
          <h2 className="text-xl font-bold text-emerald-600 mb-3">📅 Monthly Calendar</h2>
          <Calendar
            tileClassName={({ date, view }) => {
              if (view === "month") {
                const day = date.getDay();
                if (day === 0) return "text-red-500 font-bold";
                if (day === 6) return "text-yellow-500 font-bold";
              }
              return "text-gray-800";
            }}
          />
        </div>

        {/* Birthdays & Anniversaries */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
          <h2 className="text-xl font-bold text-emerald-600 mb-4">🎉 Celebrations</h2>
          <ul className="space-y-4">
            {[{ name: "John Doe", role: "🎂 Sales Department" },
              { name: "Jane Smith", role: "🎂 Marketing Department" },
              { name: "Mike Johnson", role: "🎉 Work Anniversary - HR" }
            ].map((person, i) => (
              <li className="flex items-center" key={i}>
                <img src={profile} className="w-10 h-10 rounded-full mr-3" />
                <div>
                  <p className="text-sm font-bold text-gray-800">{person.name}</p>
                  <p className="text-xs text-gray-600">{person.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <img src={cake} className="w-24 h-24 mx-auto mt-4" />
        </div>

        {/* Reporting Manager */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100 text-center">
          <h2 className="text-xl font-bold text-emerald-600 mb-3">👔 Reporting Manager</h2>
          <img src={profile} className="w-20 h-20 rounded-full mx-auto mb-2" />
          <p className="text-lg font-semibold text-black">Mike Johnson</p>
          <p className="text-sm text-gray-600">HR Department</p>
          <img src={report} className="w-full h-32 mt-4 object-contain" />
        </div>

        {/* Vision & Mission */}
        <div className="col-span-1 md:col-span-2 bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
          <div className="flex flex-col lg:flex-row justify-between items-center">
            <div className="w-full lg:w-1/2">
              <h2 className="text-xl font-bold text-emerald-600 mb-3">🏢 Vision & Mission</h2>
              <p className="text-sm text-gray-700 mb-3">
                To be the leading provider of innovative solutions that transform businesses globally.
              </p>
              <p className="text-sm text-gray-700">
                Deliver high-quality products and services that empower our customers to thrive in a competitive digital
                landscape.
              </p>
            </div>
            <img src={vision} className="w-72 h-auto mt-6 lg:mt-0" />
          </div>
        </div>

        {/* Company Info */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
          <h2 className="text-xl font-bold text-emerald-600 mb-4">📍 Company Info</h2>
          <img src={logo} className="w-36 h-auto mx-auto mb-4" />
          <p className="text-sm text-gray-800 mb-1">Company: Gessdemn Global Services</p>
          <p className="text-sm text-gray-800 mb-1">123 Business Park Ave, New York, NY 10001</p>
          <p className="text-sm text-gray-800 mb-1">Phone: +1-800-123-4567</p>
          <p className="text-sm text-gray-800 mb-1">Email: info@gessdemn.com</p>
          <div className="flex justify-center mt-4 space-x-4 text-lg">
            <FaFacebookF className="text-blue-700 hover:text-blue-900 cursor-pointer" />
            <FaTwitter className="text-sky-400 hover:text-sky-600 cursor-pointer" />
            <FaLinkedinIn className="text-blue-800 hover:text-blue-900 cursor-pointer" />
            <FaInstagram className="text-pink-500 hover:text-pink-700 cursor-pointer" />
          </div>
        </div>
      </div>
    </div>
  );
};
