import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaCalendarAlt, FaClock, FaTrashAlt, FaVideo } from "react-icons/fa";


function App() {
  const [meetings, setMeetings] = useState([]);
  const [title, setTitle] = useState("");
  const [dateTime, setDateTime] = useState(null);
  const [link, setLink] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("meetings")) || [];
    setMeetings(stored);
    stored.forEach(scheduleMeeting);
  }, []);

  const handleAddMeeting = () => {
    if (!title || !dateTime || !link) {
      toast.error("Please fill all fields!");
      return;
    }

    const newMeeting = {
      id: Date.now(),
      title,
      dateTime: dateTime.toISOString(),
      link,
    };

    const updatedMeetings = [...meetings, newMeeting];
    setMeetings(updatedMeetings);
    localStorage.setItem("meetings", JSON.stringify(updatedMeetings));

    scheduleMeeting(newMeeting);
    toast.success("Meeting scheduled successfully!");

    setTitle("");
    setDateTime(null);
    setLink("");
  };

  const scheduleMeeting = (meeting) => {
    const meetingTime = new Date(meeting.dateTime).getTime();
    const now = Date.now();
    const delay = meetingTime - now;

    if (delay > 0) {
      setTimeout(() => {
        toast.success(`Opening meeting: ${meeting.title}`);
        window.open(meeting.link, "_blank");
      }, delay);
    }
  };

  const handleDelete = (id) => {
    const updated = meetings.filter((m) => m.id !== id);
    setMeetings(updated);
    localStorage.setItem("meetings", JSON.stringify(updated));
    toast.success("Meeting deleted!");
  };

  const getCountdown = (meetingTime) => {
    const diff = new Date(meetingTime) - new Date();
    if (diff <= 0) return "Started / Passed";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${hours}h ${minutes}m ${seconds}s`;
  };

  // Update countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      setMeetings((prev) => [...prev]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="app-container">
      <Toaster position="top-center" />

      <h1 className="app-title">
        <FaVideo className="icon" /> Meeting Auto Launcher
      </h1>

      <div className="form-container">
        <input
          type="text"
          placeholder="Enter meeting title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="datetime-container">
          <FaCalendarAlt className="icon" />
          <DatePicker
            selected={dateTime}
            onChange={(date) => setDateTime(date)}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={5}
            dateFormat="MMMM d, yyyy h:mm aa"
            placeholderText="Select date & time"
          />
        </div>

        <input
          type="url"
          placeholder="Enter meeting link (Zoom/Google Meet)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />

        <button onClick={handleAddMeeting}>Add Meeting</button>
      </div>

      <h2 className="list-title">Upcoming Meetings</h2>

      {meetings.length === 0 ? (
        <p className="no-meetings">No meetings scheduled.</p>
      ) : (
        <ul className="meeting-list">
          {meetings.map((m) => (
            <li key={m.id} className="meeting-item">
              <div>
                <strong>{m.title}</strong>
                <p>
                  <FaClock className="icon" />{" "}
                  {new Date(m.dateTime).toLocaleString()}
                </p>
                <p className="countdown">⏳ {getCountdown(m.dateTime)}</p>
                <a href={m.link} target="_blank" rel="noreferrer">
                  {m.link}
                </a>
              </div>
              <button className="delete-btn" onClick={() => handleDelete(m.id)}>
                <FaTrashAlt />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
