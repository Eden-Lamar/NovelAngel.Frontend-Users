import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { FaRegEyeSlash, FaRegEye, FaLink } from "react-icons/fa";
import api from "../api/axiosInstance";

const schema = yup.object().shape({
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

const inputClassNames = {
  inputWrapper: "border-white/15 hover:border-white/30 group-data-[focus=true]:border-gold",
  input: "text-base",
};

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setServerError("");
    try {
      await api.post(`/user/reset-password/${encodeURIComponent(token)}`, {
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
      navigate("/login", {
        replace: true,
        state: { notice: "Your password has been updated. Log in with your new password." },
      });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVisibility = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      className="focus:outline-none cursor-pointer text-zinc-400 hover:text-white transition-colors"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? <FaRegEyeSlash className="text-lg" /> : <FaRegEye className="text-lg" />}
    </button>
  );

  return (
    <div className="dark relative min-h-[100dvh] w-full flex flex-col items-center justify-start bg-[#09090b] text-white px-4 pt-8 pb-8 sm:pt-16 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-120px] left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-gold/10 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-sm space-y-4 sm:space-y-7">
        {/* Brand */}
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img
              src="https://novel-angel.s3.sa-east-1.amazonaws.com/novelangelNewLogoCompressedNB.png"
              alt="Novel Angel"
              className="h-22 w-auto mx-auto"
            />
          </Link>
        </div>

        {!token ? (
          /* ───────── Missing link ───────── */
          <div className="space-y-5 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-500/10 text-2xl text-red-400">
              <FaLink />
            </span>
            <div>
              <h1 className="font-erica font-normal text-3xl leading-tight tracking-tight">
                This link isn&rsquo;t valid
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                The reset link is missing or incomplete. Request a new one and we&rsquo;ll email it to you.
              </p>
            </div>
            <Link
              to="/forgot-password"
              className="inline-flex w-full items-center justify-center rounded-full bg-gold px-6 py-3 font-bold text-black"
            >
              Request a new link
            </Link>
          </div>
        ) : (
          /* ───────── New password form ───────── */
          <>
            <div className="text-center">
              <h1 className="font-erica font-normal text-3xl leading-tight tracking-tight">
                Choose a new password
              </h1>
              <p className="mt-2 text-sm text-zinc-400">Use at least 8 characters.</p>
            </div>

            {serverError && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {serverError}{" "}
                <Link to="/forgot-password" className="font-semibold underline underline-offset-4 hover:text-red-300">
                  Request a new link
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
              <Input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                label="New password"
                autoComplete="new-password"
                variant="bordered"
                radius="lg"
                classNames={inputClassNames}
                isInvalid={!!errors.password}
                errorMessage={errors.password?.message}
                endContent={toggleVisibility}
              />

              <Input
                {...register("confirmPassword")}
                type={showPassword ? "text" : "password"}
                label="Confirm new password"
                autoComplete="new-password"
                variant="bordered"
                radius="lg"
                classNames={inputClassNames}
                isInvalid={!!errors.confirmPassword}
                errorMessage={errors.confirmPassword?.message}
              />

              <Button
                type="submit"
                radius="full"
                size="lg"
                isLoading={submitting}
                className="w-full bg-gold text-black font-bold mt-2"
              >
                {submitting ? "Updating..." : "Update password"}
              </Button>
            </form>
          </>
        )}

        <div className="text-center">
          <Link to="/login" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Back to log in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;