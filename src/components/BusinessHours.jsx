import React, { useState, useEffect, useCallback } from "react";
import { Plus, Clock, Save, Trash2, X } from "lucide-react";
import { db } from "../firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";

// Configuration
const DB_PATH = { collection: "businessWorkHours", doc: "workHours" };
const initialTimeSlot = { start: "09:00", end: "18:00" };

const initialHours = {
  Sunday: { checked: false, slots: [] },
  Monday: { checked: true, slots: [{ start: "09:00", end: "18:00" }] },
  Tuesday: { checked: true, slots: [{ start: "09:00", end: "18:00" }] },
  Wednesday: { checked: true, slots: [{ start: "09:00", end: "18:00" }] },
  Thursday: { checked: true, slots: [{ start: "09:00", end: "18:00" }] },
  Friday: { checked: true, slots: [{ start: "09:00", end: "18:00" }] },
  Saturday: { checked: false, slots: [] },
};

const BusinessHoursSettings = () => {
  const [timeFormat, setTimeFormat] = useState("24 hour");
  const [workHours, setWorkHours] = useState(initialHours);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [modalData, setModalData] = useState({ day: "", slotIndex: null });

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // --- Load Data ---
  useEffect(() => {
    const fetchBusinessHours = async () => {
      try {
        const docRef = doc(db, DB_PATH.collection, DB_PATH.doc);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setWorkHours(data.workHours || initialHours);
          setTimeFormat(data.timeFormat || "24 hour");
        }
      } catch (err) {
        console.error("Error loading business hours:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBusinessHours();
  }, []);

  // --- Logic Handlers ---
  const handleDayToggle = (day) => {
    setWorkHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        checked: !prev[day].checked,
        slots: !prev[day].checked ? [{ ...initialTimeSlot }] : [],
      },
    }));
  };

  const handleAddSlot = (day) => {
    setWorkHours((prev) => {
      // Limit slots if necessary, here we allow multiple or keep it to 1
      if (prev[day].slots.length >= 2) return prev; 
      return {
        ...prev,
        [day]: {
          ...prev[day],
          checked: true,
          slots: [...prev[day].slots, { ...initialTimeSlot }],
        },
      };
    });
  };

  const handleTimeChange = (day, index, field, value) => {
    setWorkHours((prev) => {
      const newSlots = [...prev[day].slots];
      newSlots[index] = { ...newSlots[index], [field]: value };
      return { ...prev, [day]: { ...prev[day], slots: newSlots } };
    });
  };

  const handleRemoveSlot = (day, index) => {
    setWorkHours((prev) => {
      const newSlots = prev[day].slots.filter((_, i) => i !== index);
      return {
        ...prev,
        [day]: {
          ...prev[day],
          slots: newSlots,
          checked: newSlots.length > 0,
        },
      };
    });
    setIsTimeModalOpen(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(db, DB_PATH.collection, DB_PATH.doc);
      await setDoc(docRef, {
        timeFormat,
        workHours,
        updatedAt: new Date().toISOString(),
      });
      alert("✅ Business Hours successfully updated!");
    } catch (error) {
      console.error("Save error:", error);
      alert("❌ Failed to save business hours.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-10 text-center text-gray-500">Loading settings...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      {/* Time Slot Modal */}
      {isTimeModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xl font-bold text-gray-800">Hours for {modalData.day}</h4>
              <button onClick={() => setIsTimeModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Start Time</span>
                <input
                  type="time"
                  value={workHours[modalData.day].slots[modalData.slotIndex]?.start}
                  onChange={(e) => handleTimeChange(modalData.day, modalData.slotIndex, "start", e.target.value)}
                  className="p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">End Time</span>
                <input
                  type="time"
                  value={workHours[modalData.day].slots[modalData.slotIndex]?.end}
                  onChange={(e) => handleTimeChange(modalData.day, modalData.slotIndex, "end", e.target.value)}
                  className="p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => handleRemoveSlot(modalData.day, modalData.slotIndex)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-red-600 font-medium hover:bg-red-50 rounded-xl transition-colors"
              >
                <Trash2 size={18} /> Remove
              </button>
              <button
                onClick={() => setIsTimeModalOpen(false)}
                className="flex-1 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <Clock className="text-blue-600" size={32} /> Store Schedule
          </h1>
          <p className="text-gray-500 mt-1">Manage when your shop is open for customers.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-blue-100 transition-all"
        >
          <Save size={20} /> {isSaving ? "Saving changes..." : "Save & Close"}
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Time Format Section */}
        <div className="p-8 border-b border-gray-50">
          <label className="block text-sm font-bold text-gray-700 mb-3 uppercase tracking-widest">
            Clock Format
          </label>
          <select
            value={timeFormat}
            onChange={(e) => setTimeFormat(e.target.value)}
            className="w-full max-w-xs px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 cursor-pointer"
          >
            <option value="24 hour">24-hour clock</option>
            <option value="12 hour (AM/PM)">12-hour clock (AM/PM)</option>
          </select>
        </div>

        {/* Work Hours Grid */}
        <div className="p-8">
          <h3 className="text-sm font-bold text-gray-700 mb-6 uppercase tracking-widest">Operating Days</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-7 gap-6">
            {days.map((day) => (
              <div key={day} className="flex flex-col gap-4">
                {/* Day Header */}
                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={workHours[day].checked}
                    onChange={() => handleDayToggle(day)}
                    className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-bold text-gray-800">{day}</span>
                </label>

                {/* Day Content */}
                <div className="min-h-[140px] flex flex-col gap-2">
                  {workHours[day].checked ? (
                    <>
                      {workHours[day].slots.map((slot, index) => (
                        <div
                          key={index}
                          onClick={() => {
                            setModalData({ day, slotIndex: index });
                            setIsTimeModalOpen(true);
                          }}
                          className="group relative p-3 bg-blue-50 border border-blue-100 rounded-2xl text-blue-700 text-sm font-bold text-center cursor-pointer hover:bg-blue-100 transition-all"
                        >
                          {slot.start} - {slot.end}
                        </div>
                      ))}
                      <button
                        onClick={() => handleAddSlot(day)}
                        className="mt-1 flex items-center justify-center py-2 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
                      >
                        <Plus size={20} />
                      </button>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs font-bold text-gray-300 uppercase tracking-widest bg-gray-50/50 rounded-2xl border border-dashed border-gray-100">
                      Closed
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessHoursSettings;