import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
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

const AddSubCategoryForm = ({ onSave, onClose, editingSubCategory, parentCategories }) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [parent, setParent] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [mode, setMode] = useState("image"); // "image" | "icon"
  const [selectedIcon, setSelectedIcon] = useState("");
  const [search, setSearch] = useState("");
  const [searchParent, setSearchParent] = useState("");

  const iconEntries = Object.entries(GiIcons);

  const filteredIcons = iconEntries.filter(([key]) =>
    key.toLowerCase().includes(search.toLowerCase())
  );

  const filteredParents = parentCategories.filter((cat) =>
    (cat.title || cat.name || "")
      .toLowerCase()
      .includes(searchParent.toLowerCase())
  );

  useEffect(() => {
    if (editingSubCategory) {
      setTitle(editingSubCategory.title || "");
      setSlug(editingSubCategory.slug || generateSlug(editingSubCategory.title || ""));
      setParent(editingSubCategory.p_categories || "");

      if (editingSubCategory.Image?.startsWith("data:")) {
        setPreview(editingSubCategory.Image);
        setMode("image");
      } else if (editingSubCategory.Image) {
        setSelectedIcon(editingSubCategory.Image);
        setMode("icon");
      }
    }
  }, [editingSubCategory]);

  useEffect(() => {
    // auto-generate slug while typing title if slug is empty or matches old title
    if (!editingSubCategory || slug === generateSlug(editingSubCategory?.title || "")) {
      setSlug(generateSlug(title));
    }
  }, [title]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !parent) return alert("Name and parent are required");

    let Image = "";
    if (mode === "image") {
      if (!preview) return alert("Please upload an image!");
      Image = preview;
    } else {
      if (!selectedIcon) return alert("Please select an icon!");
      Image = selectedIcon;
    }

    onSave({
      title,
      slug,
      p_categories: parent,
      Image,
    });

    // reset
    setTitle("");
    setSlug("");
    setParent("");
    setFile(null);
    setPreview("");
    setSelectedIcon("");
    setMode("image");
    setSearch("");
    setSearchParent("");
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex justify-center items-start z-50">
      <div className="bg-white p-6 shadow-lg w-full max-w-md mt-10 rounded-md">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {editingSubCategory ? "Edit" : "Add"} Sub Category
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Sub Category Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Sub Category Name:
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          {/* Slug (editable) */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Slug:
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(generateSlug(e.target.value))}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="auto-generated from title"
            />
          </div>

          {/* Parent Category */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Parent Category:
            </label>
            <input
              type="text"
              placeholder="Search categories..."
              value={searchParent}
              onChange={(e) => setSearchParent(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md mb-2"
            />
            <div className="border rounded max-h-40 overflow-y-auto">
              {filteredParents.length > 0 ? (
                filteredParents.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setParent(cat.id)}
                    className={`block w-full text-left px-3 py-2 hover:bg-orange-100 ${
                      parent === cat.id ? "bg-orange-200 font-semibold" : ""
                    }`}
                  >
                    {cat.title || cat.name}
                  </button>
                ))
              ) : (
                <p className="text-sm text-gray-500 px-3 py-2">No categories found</p>
              )}
            </div>
          </div>

          {/* Image/Icon Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Sub Category Image/Icon:
            </label>
            <div className="flex gap-4 my-2">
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
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:py-2 file:px-4 file:bg-orange-50 file:text-orange-700"
                />
                {preview && (
                  <img
                    src={preview}
                    alt="preview"
                    className="h-20 w-20 object-cover mt-2 rounded"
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
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-red-500 text-white rounded-md"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 text-white rounded-md"
            >
              {editingSubCategory ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSubCategoryForm;
