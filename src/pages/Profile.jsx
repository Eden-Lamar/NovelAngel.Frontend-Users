import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { FaEdit, FaSave, FaTimes, FaCheckCircle } from "react-icons/fa";
import { VscVerifiedFilled } from "react-icons/vsc";
import { FiUpload } from "react-icons/fi";
import { LuTrash2, LuMail } from "react-icons/lu";
import { GiTwoCoins } from "react-icons/gi";
import { PiSparkleFill } from "react-icons/pi";
import { RiShieldStarLine } from "react-icons/ri";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Avatar } from "@heroui/avatar";
import { Skeleton } from "@heroui/skeleton";
import AlertMessage from "../components/AlertMessage";
import { useAuth } from "../context/useAuth";
import SubscribedNovels from "../components/SubscribedNovels";

const panel = "rounded-3xl border border-divider bg-content1 shadow-sm";
const inputClasses = { inputWrapper: "border-divider", label: "font-semibold" };

function WalletTile({ to, icon, label, amount, hint, tone }) {
  return (
    <Link
      to={to}
      className={`group flex items-center gap-3 rounded-2xl border p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md ${tone.box}`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${tone.icon}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-default-500">{label}</p>
        <p className={`font-erica text-2xl tabular-nums tracking-wide ${tone.text}`}>{amount.toLocaleString()}</p>
      </div>
      <span className="ml-auto hidden text-xs font-semibold text-default-400 transition-colors group-hover:text-foreground sm:block">
        {hint} →
      </span>
    </Link>
  );
}

function Profile() {
  const { auth } = useAuth();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ username: "", email: "", avatar: null, removeAvatar: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState("");
  const fileInputRef = useRef(null);

  // Fetch user profile
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const profileResponse = await api.get("/user/profile", {
          headers: { Authorization: `Bearer ${auth?.token}` },
        });
        setUser(profileResponse.data.data);
        setFormData({
          username: profileResponse.data.data.username,
          email: profileResponse.data.data.email,
          avatar: null,
          removeAvatar: false,
        });
        setError(null);
      } catch (err) {
        const errorMessage = err.response?.data?.message || "Failed to load profile.";
        setError(errorMessage);
        console.error("Error fetching data:", errorMessage);
      } finally {
        setLoading(false);
      }
    };
    if (auth?.token) fetchData();
  }, [auth?.token]);

  // Watch avatar changes for live preview
  useEffect(() => {
    if (formData.avatar) {
      const objectUrl = URL.createObjectURL(formData.avatar);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreviewUrl(null);
    }
  }, [formData.avatar]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, avatar: file, removeAvatar: false }));
    }
    e.target.value = "";
  };

  const handleRemoveAvatar = () => {
    setFormData((prev) => ({ ...prev, avatar: null, removeAvatar: true }));
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const data = new FormData();
      data.append("username", formData.username);
      data.append("email", formData.email);

      if (formData.avatar) {
        data.append("avatar", formData.avatar);
      } else if (formData.removeAvatar) {
        data.append("removeAvatar", true);
      }

      const response = await api.put("/user/profile", data, {
        headers: {
          Authorization: `Bearer ${auth?.token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setUser(response.data.data);
      setIsEditing(false);
      setFormData((prev) => ({ ...prev, avatar: null, removeAvatar: false }));
      setPreviewUrl(null);
      setError(null);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to update profile.";
      setError(errorMessage);
      console.error("Error updating profile:", errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      username: user?.username || "",
      email: user?.email || "",
      avatar: null,
      removeAvatar: false,
    });
    setPreviewUrl(null);
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    setVerifyFeedback("");
    try {
      const res = await api.post("/user/resend-verification");
      setVerifyFeedback(res.data.message || "Verification email sent! Please check your inbox.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend verification email.");
    } finally {
      setResendingEmail(false);
    }
  };

  const isAdmin = user?.role === "admin";
  const avatarSrc = previewUrl || (!formData.removeAvatar && user?.avatar) || undefined;
  const hasAvatar = Boolean(previewUrl || formData.avatar || (user?.avatar && !formData.removeAvatar));

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 md:py-10">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {/* Header card */}
      {loading ? (
        <div className={`${panel} overflow-hidden`}>
          <Skeleton className="h-24 w-full rounded-none" />
          <div className="space-y-4 p-6">
            <Skeleton className="-mt-16 h-28 w-28 rounded-full" />
            <Skeleton className="h-7 w-48 rounded-lg" />
            <Skeleton className="h-4 w-64 rounded-lg" />
          </div>
        </div>
      ) : user ? (
        <section className={`${panel} overflow-hidden`}>
          {/* Cover band */}
          <div aria-hidden="true" className="h-24 bg-gradient-to-r from-gold/25 via-content2 to-cyan-500/25 md:h-28" />

          <div className="px-5 pb-6 md:px-8">
            <div className="-mt-14 flex flex-col items-center gap-4 sm:flex-row sm:items-end">
              {/* Avatar */}
              <div className="relative shrink-0">
                <Avatar
                  src={avatarSrc}
                  name={user.username}
                  alt={user.username}
                  className="h-28 w-28 bg-content2 text-3xl ring-4 ring-content1"
                  radius="full"
                />

                {isEditing && (
                  <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
                    <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleAvatarChange} />
                    <Button
                      isIconOnly
                      size="sm"
                      aria-label="Upload new photo"
                      onPress={() => fileInputRef.current?.click()}
                      radius="full"
                      className="bg-gold text-black shadow-md"
                    >
                      <FiUpload className="text-base" />
                    </Button>
                    {hasAvatar && (
                      <Button
                        isIconOnly
                        size="sm"
                        aria-label="Remove photo"
                        onPress={handleRemoveAvatar}
                        radius="full"
                        color="danger"
                        className="shadow-md"
                      >
                        <LuTrash2 className="text-base" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Name + email */}
              <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
                <h1 className="truncate font-erica text-3xl font-normal tracking-wide md:text-4xl">{user.username}</h1>
                <p className="mt-1 flex items-center justify-center gap-2 text-sm text-default-500 sm:justify-start">
                  <LuMail aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{user.email}</span>
                  {user.isEmailVerified && (
                    <VscVerifiedFilled  aria-label="Email verified" title="Email verified" className="shrink-0 text-blue-500" />
                  )}
                </p>
                {isAdmin && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-500">
                    <RiShieldStarLine aria-hidden="true" /> Admin
                  </span>
                )}
              </div>

              {!isEditing && (
                <Button
                  radius="full"
                  variant="bordered"
                  className="font-semibold"
                  startContent={<FaEdit />}
                  onPress={() => setIsEditing(true)}
                >
                  Edit profile
                </Button>
              )}
            </div>

            {/* Wallets */}
            {!isAdmin && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <WalletTile
                  to="/buy-coins"
                  icon={<GiTwoCoins />}
                  label="Purchased coins"
                  amount={user.coinBalance ?? 0}
                  hint="Buy more"
                  tone={{ box: "border-gold/25 bg-gold/5", icon: "bg-gold/15 text-gold", text: "text-gold" }}
                />
                <WalletTile
                  to="/rewards"
                  icon={<PiSparkleFill />}
                  label="Bonus coins"
                  amount={user.bonusCoinBalance ?? 0}
                  hint="Earn more"
                  tone={{ box: "border-cyan-500/25 bg-cyan-500/5", icon: "bg-cyan-500/15 text-cyan-500", text: "text-cyan-500" }}
                />
              </div>
            )}

            {/* Unverified email */}
            {!isAdmin && !user.isEmailVerified && (
              <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-600 dark:text-amber-400 sm:flex-row sm:items-center sm:justify-between">
                <span>Your email isn&apos;t verified yet. Verify it to unlock referral rewards.</span>
                <Button
                  size="sm"
                  radius="full"
                  color="warning"
                  variant="flat"
                  className="shrink-0 font-semibold"
                  isLoading={resendingEmail}
                  onPress={handleResendVerification}
                >
                  Resend link
                </Button>
              </div>
            )}
            {verifyFeedback && (
              <p role="status" className="mt-2 text-xs text-green-500">
                {verifyFeedback}
              </p>
            )}
          </div>
        </section>
      ) : null}

      {/* Details card */}
      <section className={`${panel} p-5 md:p-8`}>
        {loading ? (
          <div className="space-y-5">
            <Skeleton className="h-7 w-56 rounded-lg" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : user ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold">Account details</h2>
              <p className="text-xs text-default-500">
                {isEditing ? "Update your details, then save." : "Your personal details."}
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Input
                type="text"
                name="username"
                label="Username"
                labelPlacement="outside"
                radius="lg"
                autoComplete="username"
                value={formData.username}
                onChange={handleInputChange}
                variant={isEditing ? "bordered" : "flat"}
                isReadOnly={!isEditing}
                classNames={inputClasses}
              />
              <Input
                type="email"
                name="email"
                label="Email"
                labelPlacement="outside"
                radius="lg"
                autoComplete="email"
                value={formData.email}
                onChange={handleInputChange}
                variant={isEditing ? "bordered" : "flat"}
                isReadOnly={!isEditing}
                classNames={inputClasses}
              />
            </div>

            {isEditing && (
              <div className="flex justify-end gap-3">
                <Button radius="full" variant="bordered" startContent={<FaTimes />} onPress={handleCancel} isDisabled={saving}>
                  Cancel
                </Button>
                <Button
                  radius="full"
                  className="bg-gold font-bold text-black"
                  startContent={!saving && <FaSave />}
                  onPress={handleSave}
                  isLoading={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* Subscribed novels */}
      {auth?.user?.role === "user" && <SubscribedNovels />}
    </main>
  );
}

export default Profile;