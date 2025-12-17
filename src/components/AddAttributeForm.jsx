import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddAttributeForm = () => {
  const navigate = useNavigate();
  const [attributeName, setAttributeName] = useState('');
  const [style, setStyle] = useState('Rectangle');
  const [value, setValue] = useState('');
  const [attributeValues, setAttributeValues] = useState([]);

  const handleAddValue = () => {
    if (value.trim() !== '') {
      setAttributeValues([...attributeValues, value.trim()]);
      setValue('');
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    console.log('Attribute Name:', attributeName);
    console.log('Style:', style);
    console.log('Attribute Values:', attributeValues);
    setAttributeName('');
    setStyle('Rectangle');
    setAttributeValues([]);
    navigate("/attributes");
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold mb-6">Add Attribute</h1>
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto">
            <div className="flex flex-row gap-4 items-center">
              <label htmlFor="attributeName" className="block text-sm font-medium text-gray-700 w-40">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="attributeName"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                placeholder="Enter Attribute Name"
                value={attributeName}
                onChange={(e) => setAttributeName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-row gap-4 items-center">
              <label htmlFor="style" className="block text-sm font-medium text-gray-700 w-40">
                Style <span className="text-red-500">*</span>
              </label>
              <select
                id="style"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                required
              >
                <option>Rectangle</option>
                <option>Circle</option>
                {/* Add more style options as needed */}
              </select>
            </div>
            <p className="text-gray-600 text-xs italic mt-1 ml-44">
              *Choose the desired shape style, such as rectangle or circle. Based on your selection, variant options will be displayed on product page.
            </p>

            <div className="flex flex-row">
              <label htmlFor="value" className="block text-sm font-medium text-gray-700 w-35 mt-1">
                Value <span className="text-red-500">*</span>
              </label>
              <div className="flex-grow">
                <input
                  type="text"
                  id="value"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                  placeholder="Enter Value"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddValue}
                  className="mt-2 px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                >
                  Add Value
                </button>
              </div>
            </div>
          </div>

          {attributeValues.length > 0 && (
            <div className="mt-4 max-w-3xl mx-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Values:
              </label>
              <ul className="list-disc list-inside ml-5">
                {attributeValues.map((val, index) => (
                  <li key={index} className="text-gray-700">{val}</li>
                ))}
              </ul>
            </div>
          )}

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

export default AddAttributeForm;
