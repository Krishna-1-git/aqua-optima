import React, { useState } from "react";
import { SafePlace } from "../types";
import { API } from "../services/api";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Phone,
  User,
  CheckCircle,
  AlertTriangle,
  Save,
  X,
  Lock,
  BedDouble,
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from "lucide-react";

interface SafePlacesManagerProps {
  safePlaces: SafePlace[];
  onRefresh: () => void;
  onFocusLocation: (lat: number, lng: number) => void;
  userRole?: "admin" | "user";
}

export const SafePlacesManager: React.FC<SafePlacesManagerProps> = ({
  safePlaces,
  onRefresh,
  onFocusLocation,
  userRole = "user"
}) => {
  const isAdmin = userRole === "admin";
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<SafePlace | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<SafePlace>>({
    name: "",
    type: "Community Center",
    address: "",
    latitude: 16.5100,
    longitude: 80.6300,
    capacity: 400,
    current_occupancy: 0,
    contact_person: "",
    contact_number: "",
    facilities: ["Drinking Water", "Emergency Food", "Medical First Aid"],
    status: "Active"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const showNotification = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3500);
  };

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setEditingPlace(null);
    setFormData({
      name: "",
      type: "Community Center",
      address: "",
      latitude: 16.5120,
      longitude: 80.6350,
      capacity: 400,
      current_occupancy: 0,
      contact_person: "",
      contact_number: "",
      facilities: ["Drinking Water", "Emergency Food", "Medical First Aid"],
      status: "Active"
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (place: SafePlace) => {
    if (!isAdmin) return;
    setEditingPlace(place);
    setFormData({ ...place });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    if (!window.confirm("Are you sure you want to remove this evacuation shelter?")) return;
    try {
      await API.deleteSafePlace(id);
      showNotification("Shelter removed successfully");
      onRefresh();
    } catch (err: any) {
      alert("Error deleting: " + err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setIsSubmitting(true);
    try {
      if (editingPlace) {
        await API.updateSafePlace(editingPlace.id, formData);
        showNotification(`Bed vacancy & details updated for ${formData.name}`);
      } else {
        await API.addSafePlace(formData);
        showNotification(`New shelter registered: ${formData.name}`);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      alert("Error saving: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Bed Vacancy Adjuster for Admin
  const handleQuickVacancyAdjust = async (place: SafePlace, delta: number) => {
    if (!isAdmin) return;
    const newOccupancy = Math.max(0, Math.min(place.capacity, place.current_occupancy + delta));
    const newStatus = newOccupancy >= place.capacity ? "Full" : "Active";

    try {
      await API.updateSafePlace(place.id, {
        current_occupancy: newOccupancy,
        status: newStatus
      });
      showNotification(`Updated bed vacancy for ${place.name}: ${place.capacity - newOccupancy} free beds`);
      onRefresh();
    } catch (err: any) {
      alert("Error adjusting occupancy: " + err.message);
    }
  };

  const handleFacilityToggle = (facility: string) => {
    const current = formData.facilities || [];
    if (current.includes(facility)) {
      setFormData({ ...formData, facilities: current.filter((f) => f !== facility) });
    } else {
      setFormData({ ...formData, facilities: [...current, facility] });
    }
  };

  const filteredPlaces = safePlaces.filter((p) => {
    if (filterStatus === "ALL") return true;
    return p.status === filterStatus;
  });

  const allFacilities = [
    "Drinking Water",
    "Emergency Food",
    "Medical First Aid",
    "Power Backup (DG)",
    "Helipad Access",
    "Women & Child Sanitation"
  ];

  return (
    <div className="space-y-6">
      {/* Role Notice Banner */}
      <div
        className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs ${
          isAdmin
            ? "bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 text-amber-900"
            : "bg-gradient-to-r from-blue-50 to-slate-50 border-blue-200 text-slate-800"
        }`}
      >
        <div className="flex items-center space-x-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              isAdmin ? "bg-amber-600 text-white" : "bg-blue-600 text-white"
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <BedDouble className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm">
                {isAdmin
                  ? "Admin Control Active — Bed Vacancy & Shelter Editing Enabled"
                  : "Citizen / Public View — Real-time Bed & Shelter Availability"}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isAdmin ? "bg-amber-200 text-amber-950" : "bg-blue-200 text-blue-950"
                }`}
              >
                {isAdmin ? "Admin Edit Access" : "Read-Only"}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {isAdmin
                ? "You can modify available bed vacancies, alter current occupancy, adjust total shelter capacity, and add/remove emergency relief centers."
                : "Live evacuation shelter and bed availability across Krishna River basin. Only emergency management administrators have permission to alter bed vacancy counts."}
            </p>
          </div>
        </div>

        {actionMessage && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm animate-fade-in shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>{actionMessage}</span>
          </div>
        )}
      </div>

      {/* Header Bar */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            <span>Evacuation Shelters &amp; Bed Vacancy Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time logistical monitoring of flood relief camps, bed vacancies, and emergency officer contacts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium">Filter Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white font-medium text-slate-700"
            >
              <option value="ALL">All Shelters</option>
              <option value="Active">Active Only</option>
              <option value="Full">Full (&gt;90%)</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {isAdmin ? (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Shelter</span>
            </button>
          ) : (
            <div className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-100 text-slate-500 text-xs border border-slate-200">
              <Lock className="w-3.5 h-3.5" />
              <span>Admin required to add</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid of Shelter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlaces.map((place) => {
          const occRatio = place.current_occupancy / Math.max(1, place.capacity);
          const isFull = occRatio >= 0.95;
          const isWarning = occRatio >= 0.85 && !isFull;
          const availableBeds = Math.max(0, place.capacity - place.current_occupancy);

          return (
            <div
              key={place.id}
              className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase tracking-wide">
                      {place.type}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 mt-1">{place.name}</h3>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      place.status === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : place.status === "Full"
                        ? "bg-red-100 text-red-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {place.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 flex items-center space-x-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{place.address}</span>
                </p>

                {/* Occupancy & Bed Vacancy Box */}
                <div className="space-y-2 mb-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-semibold flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-blue-600" />
                      <span>Bed Vacancy Status:</span>
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        availableBeds > 50
                          ? "bg-emerald-100 text-emerald-800"
                          : availableBeds > 0
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {availableBeds} Beds Vacant
                    </span>
                  </div>

                  <div className="flex justify-between text-xs text-slate-600 font-medium pt-1">
                    <span>Occupied Beds: <strong>{place.current_occupancy}</strong></span>
                    <span>Total Bed Capacity: <strong>{place.capacity}</strong></span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isFull ? "bg-red-600" : isWarning ? "bg-amber-500" : "bg-emerald-600"
                      }`}
                      style={{ width: `${Math.min(100, occRatio * 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-500 pt-0.5">
                    <span>
                      Occupancy: <strong>{(occRatio * 100).toFixed(0)}%</strong>
                    </span>
                    {isWarning && (
                      <span className="text-amber-700 font-bold flex items-center space-x-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>High Occupancy (&gt;85%)</span>
                      </span>
                    )}
                    {isFull && (
                      <span className="text-red-700 font-bold">
                        Shelter Full
                      </span>
                    )}
                  </div>

                  {/* ADMIN ONLY: Quick Vacancy Adjusters */}
                  {isAdmin && (
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-semibold text-slate-700">Quick Adjust Beds:</span>
                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => handleQuickVacancyAdjust(place, -10)}
                          disabled={place.current_occupancy <= 0}
                          title="Free up 10 beds"
                          className="px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-300 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickVacancyAdjust(place, +10)}
                          disabled={place.current_occupancy >= place.capacity}
                          title="Occupy 10 beds"
                          className="px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-300 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(place)}
                          title="Open full edit form to set exact beds/capacity"
                          className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 border border-amber-300 font-bold text-amber-900 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Facilities Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {place.facilities.map((fac, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                    >
                      {fac}
                    </span>
                  ))}
                </div>

                {/* Contact Info */}
                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Officer: <strong>{place.contact_person}</strong></span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Phone: <strong>{place.contact_number}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                <button
                  onClick={() => onFocusLocation(place.latitude, place.longitude)}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center space-x-1 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Show on Map</span>
                </button>

                {isAdmin ? (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(place)}
                      title="Edit bed vacancy and shelter parameters"
                      className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit Vacancy</span>
                    </button>
                    <button
                      onClick={() => handleDelete(place.id)}
                      title="Remove shelter"
                      className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-[11px] text-slate-400">
                    <Lock className="w-3 h-3" />
                    <span>Admin Edit Only</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal (Admin Only) */}
      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 z-[2000] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full p-5 sm:p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-600" />
                  <span>{editingPlace ? "Edit Bed Vacancy & Shelter Details" : "Register New Safe Shelter"}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Update bed capacity, occupancy, operational status, and emergency facilities.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-semibold text-slate-700 mb-1">Shelter Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-semibold text-slate-700 mb-1">Facility Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Community Center">Community Center</option>
                    <option value="Municipal School">Municipal School</option>
                    <option value="Indoor Stadium">Indoor Stadium</option>
                    <option value="Government College">Government College</option>
                    <option value="Disaster Relief Camp">Disaster Relief Camp</option>
                  </select>
                </div>
              </div>

              {/* Bed Vacancy Management Highlight Box */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center space-x-2 text-amber-900 font-bold">
                  <BedDouble className="w-4 h-4 text-amber-600" />
                  <span>Bed Vacancy &amp; Capacity Controls</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Total Bed Capacity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.capacity}
                      onChange={(e) => {
                        const cap = parseInt(e.target.value) || 0;
                        setFormData({ ...formData, capacity: cap });
                      }}
                      className="w-full px-2.5 py-1.5 border border-amber-300 rounded-lg bg-white font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Occupied Beds</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.current_occupancy}
                      onChange={(e) => {
                        const occ = parseInt(e.target.value) || 0;
                        const cap = formData.capacity || 1;
                        setFormData({
                          ...formData,
                          current_occupancy: occ,
                          status: occ >= cap ? "Full" : "Active"
                        });
                      }}
                      className="w-full px-2.5 py-1.5 border border-amber-300 rounded-lg bg-white font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Calculated Free Beds</label>
                    <div className="w-full px-2.5 py-1.5 border border-emerald-300 rounded-lg bg-emerald-50 font-bold text-emerald-800 flex items-center justify-center">
                      {Math.max(0, (formData.capacity || 0) - (formData.current_occupancy || 0))} Vacant
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Shelter Operational Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 border border-amber-300 rounded-lg bg-white"
                  >
                    <option value="Active">Active (Operational &amp; Accepting Evacuees)</option>
                    <option value="Full">Full (At Maximum Capacity)</option>
                    <option value="Inactive">Inactive (Reserved / Maintenance)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Officer</label>
                  <input
                    type="text"
                    required
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emergency Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.contact_number}
                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Facilities Available</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  {allFacilities.map((fac) => {
                    const checked = formData.facilities?.includes(fac);
                    return (
                      <label key={fac} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleFacilityToggle(fac)}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-slate-700">{fac}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingPlace ? "Save Bed Vacancy Changes" : "Register Shelter"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
