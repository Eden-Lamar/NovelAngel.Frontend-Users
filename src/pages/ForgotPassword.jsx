import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { IoArrowBack } from "react-icons/io5";
import { FaRegEnvelope } from "react-icons/fa";
import api from "../api/axiosInstance";

const schema = yup.object().shape({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
});

const RESEND_SECONDS = 30;

function ForgotPassword() {
  const [sentTo, setSentTo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendLink = async (email) => {
    setSubmitting(true);
    setServerError("");
    try {
      await api.post("/user/forgot-password", { email: email.trim() });
      setSentTo(email.trim());
      setCooldown(RESEND_SECONDS);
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

  const onSubmit = (data) => sendLink(data.email);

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

        {sentTo ? (
          /* ───────── Confirmation ───────── */
          <div className="space-y-5 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-2xl text-gold">
              <FaRegEnvelope />
            </span>
            <div>
              <h1 className="font-erica font-normal text-3xl leading-tight tracking-tight">
                Check your inbox
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                If an account exists for <strong className="text-white break-all">{sentTo}</strong>, we&rsquo;ve
                sent a link to reset your password. It expires in 1 hour.
              </p>
              <p className="mt-2 text-xs text-zinc-500">Can&rsquo;t find it? Check your spam folder.</p>
            </div>

            {serverError && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {serverError}
              </div>
            )}

            <div className="space-y-3">
              <Button
                variant="bordered"
                radius="full"
                size="lg"
                isLoading={submitting}
                isDisabled={cooldown > 0}
                onPress={() => sendLink(sentTo)}
                className="w-full border-white/15 hover:border-white/30 text-white font-semibold"
              >
                {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend email"}
              </Button>
              <button
                type="button"
                onClick={() => setSentTo("")}
                className="text-sm text-zinc-400 underline underline-offset-4 hover:text-gold transition-colors"
              >
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          /* ───────── Request form ───────── */
          <>
            <div className="text-center">
              <h1 className="font-erica font-normal text-3xl leading-tight tracking-tight">
                Forgot password?
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Enter your email and we&rsquo;ll send you a link to choose a new password. Signed up with Google?
                This also lets you set a password.
              </p>
            </div>

            {serverError && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3 sm:space-y-4">
              <Input
                {...register("email")}
                type="email"
                label="Email"
                autoComplete="email"
                variant="bordered"
                radius="lg"
                classNames={{
                  inputWrapper: "border-white/15 hover:border-white/30 group-data-[focus=true]:border-gold",
                  input: "text-base",
                }}
                isInvalid={!!errors.email}
                errorMessage={errors.email?.message}
              />

              <Button
                type="submit"
                radius="full"
                size="lg"
                isLoading={submitting}
                className="w-full bg-gold text-black font-bold mt-2"
              >
                {submitting ? "Sending..." : "Send reset link"}
              </Button>
            </form>
          </>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <IoArrowBack /> Back to log in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;