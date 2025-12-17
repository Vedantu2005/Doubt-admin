import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import dayjs from "dayjs";

const SectionTitle = ({ children }) => (
  <h3 className="text-2xl font-semibold text-orange-700 border-b-2 border-orange-300 pb-2 mb-6 tracking-wide">
    {children}
  </h3>
);

const AddressCard = ({ address }) => (
  <div className="border border-gray-300 rounded-lg p-5 mb-5 shadow-sm hover:shadow-md transition-shadow duration-300 bg-white">
    <p className="text-gray-700 text-base mb-1"><span className="font-semibold">Type:</span> {address.type?.trim() || "N/A"}</p>
    <p className="text-gray-600 text-sm mb-1"><span className="font-semibold">Details:</span> {address.details || address.address || "N/A"}</p>
    <p className="text-gray-600 text-sm mb-1"><span className="font-semibold">Phone:</span> {address.phone || "N/A"}</p>
    <p className="text-gray-600 text-sm mb-1"><span className="font-semibold">Pin:</span> {address.pin || "N/A"}</p>
    <p className="text-gray-600 text-sm mb-1"><span className="font-semibold">Source:</span> {address.source || "N/A"}</p>
    <p className="text-gray-600 text-sm"><span className="font-semibold">Default:</span> {address.isDefault ? "Yes" : "No"}</p>
  </div>
);

const UserProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const docRef = doc(db, "users", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUser(docSnap.data());
        } else {
          setError("User not found");
        }
      } catch (err) {
        setError("Error fetching user data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-orange-400 text-lg font-medium">
        Loading user data...
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-screen text-red-600 text-lg font-semibold">
        {error}
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-10 bg-white rounded-xl shadow-lg mt-14">
      <h1 className="text-4xl font-extrabold text-orange-800 mb-10 text-center tracking-tight">
        User Profile
      </h1>

      {/* Profile Header */}
      <div className="flex items-center space-x-8 mb-12">
        <div className="h-28 w-28 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-extrabold text-5xl select-none shadow-inner">
          {user.firstName?.[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <h2 className="text-3xl font-semibold text-gray-900">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-orange-600 font-medium text-lg">{user.email}</p>
        </div>
      </div>

      {/* User Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 text-gray-700 text-lg mb-14">
        <div>
          <p className="font-semibold">Phone</p>
          <p className="mt-1">{user.phone || "N/A"}</p>
        </div>
        <div>
          <p className="font-semibold">Status</p>
          <span
            className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-semibold ${
              user.status
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {user.status ? "Active" : "Inactive"}
          </span>
        </div>
        <div>
          <p className="font-semibold">Created At</p>
          <p className="mt-1">
            {user.createdAt
              ? dayjs(user.createdAt.toDate()).format("DD MMM YYYY, h:mm A")
              : "N/A"}
          </p>
        </div>
      </div>

      {/* Addresses */}
      {user.addresses && user.addresses.length > 0 && (
        <section className="mb-12">
          <SectionTitle>Addresses</SectionTitle>
          {user.addresses.map((address, idx) => (
            <AddressCard key={idx} address={address} />
          ))}
        </section>
      )}

      {/* Billing Addresses */}
      {user.billingAddresses && user.billingAddresses.length > 0 && (
        <section className="mb-12">
          <SectionTitle>Billing Addresses</SectionTitle>
          {user.billingAddresses.map((address, idx) => (
            <AddressCard key={idx} address={address} />
          ))}
        </section>
      )}

      {/* Shipping Addresses */}
      {user.shippingAddresses && user.shippingAddresses.length > 0 && (
        <section className="mb-12">
          <SectionTitle>Shipping Addresses</SectionTitle>
          {user.shippingAddresses.map((address, idx) => (
            <AddressCard key={idx} address={address} />
          ))}
        </section>
      )}

      {/* Bank Details */}
      {user.bankDetails && (
        <section className="mb-12">
          <SectionTitle>Bank Details</SectionTitle>
          <div className="border border-gray-300 rounded-lg p-6 bg-orange-50 text-orange-900 text-lg space-y-2 shadow-sm">
            <p><span className="font-semibold">Account Number:</span> {user.bankDetails.accountNumber || "N/A"}</p>
            <p><span className="font-semibold">Bank Name:</span> {user.bankDetails.bankName || "N/A"}</p>
            <p><span className="font-semibold">Holder Name:</span> {user.bankDetails.holderName || "N/A"}</p>
            <p><span className="font-semibold">IFSC Code:</span> {user.bankDetails.ifscCode || "N/A"}</p>
            <p><span className="font-semibold">SWIFT Code:</span> {user.bankDetails.swiftCode || "N/A"}</p>
            <p><span className="font-semibold">Paypal Email:</span> {user.bankDetails.paypalEmail || "N/A"}</p>
          </div>
        </section>
      )}

      {/* Back Button */}
      <div className="flex justify-center">
        <button
          onClick={() => window.history.back()}
          className="bg-orange-700 hover:bg-orange-800 text-white font-semibold px-8 py-3 rounded-lg shadow-md transition"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default UserProfile;
