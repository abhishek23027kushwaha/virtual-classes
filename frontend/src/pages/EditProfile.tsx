import axios from "axios";
import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../components/Nav";
import type { User } from "../types";

function EditProfile() {
  const { userData } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [name, setName] = useState(userData?.name || "");
  const [description, setDescription] = useState(userData?.description || "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const updateProfile = async () => {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    if (photo) {
      formData.append("photoUrl", photo);
    }

    setLoading(true);
    try {
      const result = await axios.post<User>(
        serverUrl + "/api/user/updateprofile",
        formData,
        { withCredentials: true }
      );
      dispatch(setUserData(result.data));
      navigate("/profile");
      setLoading(false);
      toast.success("Profile Updated Successfully");
    } catch (error: unknown) {
      console.log(error);
      toast.error("Profile Update Error");
      setLoading(false);
    }
  };

  return (
    <div className="vc-page min-h-screen flex items-center justify-center px-4 pt-[86px] lg:pt-10 pb-12">
      <Nav />
      <div className="vc-card rounded-3xl p-8 max-w-xl w-full relative">
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 transition cursor-pointer"
          aria-label="Back to profile"
        >
          <FaArrowLeftLong className="w-4 h-4" />
        </button>

        <h2 className="text-2xl font-bold text-center text-white mb-6">
          Edit Profile
        </h2>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
          <div className="flex justify-center">
            {userData?.photoUrl ? (
              <img
                src={userData.photoUrl}
                className="w-24 h-24 rounded-full object-cover border-2 border-[#88a4ff]"
                alt={userData.name}
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#141f3a] border-2 border-[#88a4ff] text-white flex items-center justify-center text-3xl font-bold">
                {userData?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Profile Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="w-full vc-input rounded-xl p-2 text-sm file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#88a4ff] file:text-slate-950 hover:file:bg-[#9db6ff]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full vc-input px-4 py-2.5 rounded-xl text-sm"
              placeholder="Full Name"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Email
            </label>
            <input
              type="email"
              readOnly
              value={userData?.email ?? ""}
              className="w-full vc-input px-4 py-2.5 rounded-xl text-sm opacity-60 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Bio
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full vc-input px-4 py-2.5 rounded-xl text-sm"
              placeholder="About you"
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={updateProfile}
            className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center"
          >
            {loading ? <ClipLoader size={22} color="#0b1220" /> : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
