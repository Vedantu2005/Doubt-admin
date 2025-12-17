import React, { useState, useEffect } from "react";
import * as GiIcons from "react-icons/gi";

// Helper to generate slug from title
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
};

const AddCategoryForm = ({ onSave, onCancel, editingCategory }) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [mode, setMode] = useState("image"); // "image" or "icon"
  const [selectedIcon, setSelectedIcon] = useState("");
  const [search, setSearch] = useState("");

  const iconEntries = Object.entries(GiIcons);
  const filteredIcons = iconEntries.filter(([key]) =>
    key.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (editingCategory) {
      setTitle(editingCategory.title || "");
      setSlug(editingCategory.slug || generateSlug(editingCategory.title || ""));

      if (editingCategory.c_image?.startsWith("data:")) {
        setPreview(editingCategory.c_image);
        setMode("image");
      } else {
        setSelectedIcon(editingCategory.c_image);
        setMode("icon");
      }
    }
  }, [editingCategory]);

  useEffect(() => {
    // auto-generate slug while typing title if slug matches old title
    if (!editingCategory || slug === generateSlug(editingCategory?.title || "")) {
      setSlug(generateSlug(title));
    }
  }, [title]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);

      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title) return alert("Category name is required!");

    let c_image = mode === "image" ? preview : selectedIcon;
    if (mode === "image" && !preview) return alert("Please upload an image!");
    if (mode === "icon" && !selectedIcon) return alert("Please select an icon!");

    onSave({ title, slug, c_image });

    // reset form
    setTitle("");
    setSlug("");
    setFile(null);
    setPreview("");
    setSelectedIcon("");
  };

  return (
    <tr className="bg-white border-b border-gray-200">
      {/* Image/Icon Selector */}
      <td className="px-6 py-4 text-center max-w-xs">
        <div className="flex gap-2 justify-center mb-2">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              value="image"
              checked={mode === "image"}
              onChange={() => setMode("image")}
            />
            Upload Image
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              value="icon"
              checked={mode === "icon"}
              onChange={() => setMode("icon")}
            />
            Select Icon
          </label>
        </div>

        {mode === "image" ? (
          <>
            <input type="file" onChange={handleFileChange} accept="image/*" />
            {preview && (
              <img
                src={preview}
                alt="preview"
                className="h-10 w-10 object-cover mx-auto mt-2"
              />
            )}
          </>
        ) : (
          <>
            <input
              type="text"
              placeholder="Search icons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 p-2 rounded-md w-full mb-2"
            />
            <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-scroll p-2 border rounded">
              {filteredIcons.map(([key, IconComp]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedIcon(key)}
                  className={`p-2 border rounded-md ${
                    selectedIcon === key ? "bg-orange-200" : "bg-white"
                  }`}
                  title={key}
                >
                  <IconComp size={20} className="mx-auto" />
                </button>
              ))}
              {filteredIcons.length === 0 && (
                <p className="col-span-6 text-sm text-gray-500 text-center">
                  No icons found
                </p>
              )}
            </div>
          </>
        )}
      </td>

      {/* Title and Slug */}
      <td className="px-6 py-4 text-center flex flex-col gap-1">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Category Name"
          className="border border-gray-300 p-2 rounded-md w-full"
        />
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(generateSlug(e.target.value))}
          placeholder="Slug"
          className="border border-gray-300 p-2 rounded-md w-full"
        />
      </td>

      {/* Buttons */}
      <td className="px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={handleSubmit}
            className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600"
          >
            {editingCategory ? "Update" : "Save"}
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Cancel
          </button>
        </div>
      </td>
    </tr>
  );
};

export default AddCategoryForm;
