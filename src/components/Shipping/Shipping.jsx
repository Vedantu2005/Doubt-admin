import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, X } from "lucide-react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase";

const allCountries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Brazzaville)", "Congo (Kinshasa)",
  "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland",
  "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Korea (North)", "Korea (South)",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius",
  "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia",
  "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway", "Oman",
  "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
  "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan",
  "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];


const Shipping = () => {
  const navigate = useNavigate();
  const [shippingCountries, setShippingCountries] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedCountriesInModal, setSelectedCountriesInModal] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false); // 👈 for submit loading
  const [successMsg, setSuccessMsg] = useState(""); // 👈 for success message
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const shippingRef = collection(db, "shippingCountries");

  useEffect(() => {
    const fetchCountries = async () => {
      const snapshot = await getDocs(shippingRef);
      const countriesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setShippingCountries(countriesData);
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEdit = (countryName) => {
    navigate(`/shipping/${countryName}`);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "shippingCountries", id));
    setShippingCountries((prev) =>
      prev.filter((country) => country.id !== id)
    );
  };

  const openModal = () => {
    setSelectedCountriesInModal([]);
    setSearchTerm("");
    setShowDropdown(false);
    setShowModal(true);
    setSuccessMsg("");
  };

  const closeModal = () => {
    setShowModal(false);
    setSearchTerm("");
    setShowDropdown(false);
    setLoading(false);
    setSuccessMsg("");
  };

  const handleSelectCountry = (country) => {
    if (!selectedCountriesInModal.includes(country)) {
      setSelectedCountriesInModal([...selectedCountriesInModal, country]);
    }
    setSearchTerm("");
    setShowDropdown(false);
    inputRef.current.focus();
  };

  const handleRemoveSelectedCountry = (countryToRemove) => {
    setSelectedCountriesInModal(
      selectedCountriesInModal.filter((c) => c !== countryToRemove)
    );
  };

  const handleModalSubmit = async () => {
    setLoading(true); // start loading

    try {
      for (const country of selectedCountriesInModal) {
        const existing = shippingCountries.find((c) => c.country === country);
        if (existing) {
          await updateDoc(doc(db, "shippingCountries", existing.id), {
            count: (existing.count || 1) + 1,
          });
        } else {
          await addDoc(shippingRef, { country, count: 1 });
        }
      }

      // Refresh list
      const snapshot = await getDocs(shippingRef);
      const updatedCountries = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setShippingCountries(updatedCountries);

      // ✅ Show success message
      setSuccessMsg("Countries saved successfully!");
      setTimeout(() => {
        closeModal(); // close after short delay
      }, 1000);
    } catch (err) {
      console.error("Error saving countries:", err);
    } finally {
      setLoading(false); // stop loading
    }
  };

  const filteredCountries = allCountries.filter(
    (country) =>
      country.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !selectedCountriesInModal.includes(country)
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white max-w-4xl mx-auto shadow p-6">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">Shipping</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={openModal}
              className="px-4 py-2 text-orange-500 border-1 border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Select Country</span>
            </button>
          </div>
        </div>

        {/* Shipping Countries Display */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {shippingCountries.map((country) => (
            <div
              key={country.id}
              className="bg-gray-50 border border-gray-200 p-4 flex justify-between items-center"
            >
              <span className="text-lg font-medium text-gray-800">
                {country.country}{" "}
                <span className="text-sm text-gray-500">
                  ({country.count || 1})
                </span>
              </span>
              <div className="flex items-center space-x-2">
                <Edit
                  size={18}
                  className="text-gray-500 cursor-pointer"
                  onClick={() => handleEdit(country.country)}
                />
                <Trash2
                  size={18}
                  className="text-red-500 cursor-pointer"
                  onClick={() => handleDelete(country.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-semibold mb-4 text-center">
              Select Country
            </h2>
            <div className="relative mb-4" ref={dropdownRef}>
              <div
                className="border border-gray-300 p-2 flex flex-wrap items-center min-h-[40px] cursor-pointer"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                {selectedCountriesInModal.length > 0 ? (
                  selectedCountriesInModal.map((country) => (
                    <span
                      key={country}
                      className="flex items-center bg-orange-100 text-orange-800 text-sm font-medium px-2.5 py-0.5 mr-2 mb-1"
                    >
                      {country}
                      <X
                        size={14}
                        className="ml-1 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSelectedCountry(country);
                        }}
                      />
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500">Select</span>
                )}
                <input
                  ref={inputRef}
                  type="text"
                  className="flex-1 min-w-0 p-1 focus:outline-none"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder={
                    selectedCountriesInModal.length === 0
                      ? "Search countries..."
                      : ""
                  }
                />
              </div>
              {showDropdown && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 max-h-60 overflow-y-auto z-10">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country) => (
                      <div
                        key={country}
                        className="p-2 hover:bg-gray-100 hover:text-orange-500 cursor-pointer"
                        onClick={() => handleSelectCountry(country)}
                      >
                        {country}
                      </div>
                    ))
                  ) : (
                    <div className="p-2 text-gray-500">No countries found.</div>
                  )}
                </div>
              )}
            </div>

            {/* ✅ Success message */}
            {successMsg && (
              <div className="text-green-600 text-center mb-3">
                {successMsg}
              </div>
            )}

            <div className="flex justify-end space-x-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 border border-orange-500 text-orange-500 hover:bg-orange-50 cursor-pointer"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleModalSubmit}
                disabled={loading}
                className={`px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer flex items-center`}
              >
                {loading ? (
                  <span className="animate-spin mr-2 border-2 border-white border-t-transparent rounded-full w-4 h-4"></span>
                ) : null}
                {loading ? "Saving..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shipping;
