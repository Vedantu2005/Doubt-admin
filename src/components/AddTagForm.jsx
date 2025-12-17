import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddTagForm = () => {
  const navigate = useNavigate();
  const [tagName, setTagName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(true);

  const handleSave = (e) => {
    e.preventDefault();
    console.log('Tag Name:', tagName);
    console.log('Description:', description);
    console.log('Status:', status);
    setTagName('');
    setDescription('');
    setStatus(true);
    navigate("/tags"); 
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold mb-6">Add Tag</h1>
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto">
            <div className="flex flex-row gap-4 items-center">
              <label htmlFor="tagName" className="block text-sm font-medium text-gray-700 w-40">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="tagName"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                placeholder="Enter Tag Name"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-row gap-4 items-center">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 w-40">
                Description
              </label>
              <textarea
                id="description"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                placeholder="Enter Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
              ></textarea>
            </div>

            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Status
              </label>
              <label className="relative inline-flex items-center cursor-pointer mt-1">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={status}
                  onChange={() => setStatus(!status)}
                />
                <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end mx-auto max-w-3xl">
            <button
              type="submit"
              className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTagForm;
