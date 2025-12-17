import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddRoleForm = () => {
  const navigate = useNavigate();
  const [roleName, setRoleName] = useState('');
  const [permissions, setPermissions] = useState({
    Users: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Roles: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Products: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Attributes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Categories: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Tags: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Brands: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    'License Keys': { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Stores: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    'Vendor Wallets': { All: false, Index: false, Credit: false, Debit: false },
    'Commission History': { All: false, Index: false },
    'Withdraw Requests': { All: false, Index: false, Create: false, Action: false },
    Attachments: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Blogs: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Pages: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Taxes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Shippings: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Coupons: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Currencies: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Points: { All: false, Index: false, Credit: false, Debit: false },
    Wallets: { All: false, Index: false, Credit: false, Debit: false },
    'Questions And Answers': { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Subscribes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Notices: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    Themes: { All: false, Index: false, Edit: false },
    'Theme Options': { All: false, Index: false, Edit: false },
    Menus: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
    'App Settings': { All: false, Index: false, Edit: false },
    Settings: { All: false, Index: false, Edit: false },
  });

  const handlePermissionChange = (module, permissionType) => {
    setPermissions((prevPermissions) => {
      const newPermissions = { ...prevPermissions };
      if (permissionType === 'All') {
        const allChecked = !newPermissions[module].All;
        for (const key in newPermissions[module]) {
          newPermissions[module][key] = allChecked;
        }
      } else {
        newPermissions[module][permissionType] = !newPermissions[module][permissionType];
        if (!newPermissions[module][permissionType]) {
          newPermissions[module].All = false;
        } else {
          const allSpecificChecked = Object.keys(newPermissions[module])
            .filter(key => key !== 'All')
            .every(key => newPermissions[module][key]);
          newPermissions[module].All = allSpecificChecked;
        }
      }
      return newPermissions;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Role Name:', roleName);
    console.log('Permissions:', permissions);
    setRoleName('');
    setPermissions({
      Users: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Roles: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Products: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Attributes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Categories: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Tags: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Brands: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      'License Keys': { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Stores: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      'Vendor Wallets': { All: false, Index: false, Credit: false, Debit: false },
      'Commission History': { All: false, Index: false },
      'Withdraw Requests': { All: false, Index: false, Create: false, Action: false },
      Attachments: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Blogs: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Pages: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Taxes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Shippings: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Coupons: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Currencies: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Points: { All: false, Index: false, Credit: false, Debit: false },
      Wallets: { All: false, Index: false, Credit: false, Debit: false },
      'Questions And Answers': { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Subscribes: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Notices: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      Themes: { All: false, Index: false, Edit: false },
      'Theme Options': { All: false, Index: false, Edit: false },
      Menus: { All: false, Index: false, Create: false, Edit: false, Destroy: false },
      'App Settings': { All: false, Index: false, Edit: false },
      Settings: { All: false, Index: false, Edit: false },
    });
    navigate("/users/roles");
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-4xl"> 
        <h1 className="text-2xl font-semibold mb-6">Add Role</h1>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto">
            <div className="flex flex-row gap-4 items-center mb-4">
              <label htmlFor="roleName" className="block text-md font-medium text-gray-700 w-40">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="roleName"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                placeholder="Role Name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-md font-medium text-gray-700 mb-2">
                Permissions <span className="text-red-500">*</span>
              </label>
              <div className="p-4 rounded-md">
                {Object.entries(permissions).map(([module, modulePermissions]) => (
                  <div key={module} className="flex items-center mb-2 py-4 border-b border-gray-300">
                    <span className="text-base w-40 text-gray-700">{module}:</span>
                    {Object.entries(modulePermissions).map(([permissionType, isChecked]) => (
                      <label key={permissionType} className="text-base inline-flex items-center ml-4">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-orange-600"
                          checked={isChecked}
                          onChange={() => handlePermissionChange(module, permissionType)}
                        />
                        <span className="ml-2 text-gray-700">{permissionType}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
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

export default AddRoleForm;
