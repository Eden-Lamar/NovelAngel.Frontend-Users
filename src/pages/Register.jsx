import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { FaRegEyeSlash, FaRegEye } from "react-icons/fa";
import { RiGiftLine } from "react-icons/ri";
import { useAuth } from "../context/useAuth";

const schema = yup.object().shape({
  username: yup
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must not exceed 30 characters")
    .required("Username is required"),
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});

function Register() {
  const navigate = useNavigate();
  const { register: registerUser, loading } = useAuth();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [searchParams] = useSearchParams();
  const refFromUrl = searchParams.get("ref");

  useEffect(() => {
    if (refFromUrl) {
      sessionStorage.setItem("novelAngel_ref", refFromUrl);
    }
  }, [refFromUrl]);

  const activeReferralCode =
    refFromUrl || sessionStorage.getItem("novelAngel_ref") || "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setServerError("");

    const result = await registerUser(
      data.username,
      data.email,
      data.password,
      activeReferralCode
    );

    if (result.success) {
      sessionStorage.removeItem("novelAngel_ref");
      if (window.history.state && window.history.state.idx > 0) {
        navigate(-1);
      } else {
        navigate("/");
      }
    } else {
      setServerError(result.error || "Registration failed. Please try again.");
    }
  };

  const handleGoogleSignUp = () => {
    const query = activeReferralCode
      ? `?ref=${encodeURIComponent(activeReferralCode)}`
      : "";
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/user/auth/google${query}`;
  };

  return (
    <div className="dark relative min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#09090b] text-white px-4 py-4 sm:py-12 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-120px] left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-gold/10 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-sm space-y-4 sm:space-y-7">
        {/* Brand & Header */}
        <div className="text-center space-y-1.5 sm:space-y-3">
          <Link to="/" className="inline-block">
            <img
                src="https://novel-angel.s3.sa-east-1.amazonaws.com/novelangelNewLogoCompressedNB.png"
                alt="Novel Angel"
                className="h-22 w-auto mx-auto"
            />
          </Link>
          <div>
            <h1 className="mt-1 font-erica font-normal capitalize text-3xl leading-tight tracking-tight">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Start your reading adventure today
            </p>
          </div>
        </div>

        {/* Referral Banner */}
        {activeReferralCode && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-300 leading-relaxed">
            <RiGiftLine className="text-base shrink-0 mt-0.5" />
            <span>
            Referral code <strong>{activeReferralCode}</strong> applied. Verify
            your email after signup to claim <strong>+20 bonus coins</strong>.
            </span>
        </div>
        )}

        {/* Server Error */}
        {serverError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {serverError}
        </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
        <Input
            {...register("username")}
            type="text"
            label="Username"
            autoComplete="username"
            variant="bordered"
            radius="lg"
            classNames={{
            inputWrapper: "border-white/15 hover:border-white/30 group-data-[focus=true]:border-gold",
            input: "text-base",
            }}
            isInvalid={!!errors.username}
            errorMessage={errors.username?.message}
        />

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

        <Input
            {...register("password")}
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="new-password"
            variant="bordered"
            radius="lg"
            classNames={{
                inputWrapper: "border-white/15 hover:border-white/30 group-data-[focus=true]:border-gold",
                input: "text-base",
            }}
            isInvalid={!!errors.password}
            errorMessage={errors.password?.message}
            endContent={
            <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="focus:outline-none cursor-pointer text-zinc-400 hover:text-white transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
            >
                {showPassword ? (
                <FaRegEyeSlash className="text-lg" />
                ) : (
                <FaRegEye className="text-lg" />
                )}
            </button>
            }
        />

        <Button
            type="submit"
            radius="full"
            size="lg"
            isLoading={loading}
            className="w-full bg-gold text-black font-bold mt-2"
        >
            {loading ? "Creating account..." : "Create account"}
        </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 text-xs text-zinc-500">
            <div className="flex-1 h-px bg-white/10" />
            <span>or</span>
            <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Google Sign Up */}
        <Button
            variant="bordered"
            radius="full"
            size="lg"
            className="w-full border-white/15 hover:border-white/30 text-white font-semibold"
            startContent={
            <img
                alt="Google logo"
                loading="lazy"
                width="18"
                height="18"
                decoding="async"
                src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
            />
        }
        onPress={handleGoogleSignUp}
        >
            Continue with Google
        </Button>

        {/* Footer Links */}
        <div className="space-y-3 text-center pt-1">
          <p className="text-sm text-zinc-400">
            Already have an account?{" "}
            <Link
                to="/login"
                className="text-white font-semibold underline underline-offset-4 hover:text-gold transition-colors"
            >
                Log in
            </Link>
        </p>

        <p className="text-xs text-zinc-500 leading-relaxed">
            By continuing, you agree to Novel Angel&apos;s{" "}
            <Link to="/terms" className="underline hover:text-zinc-300 transition-colors">
                Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline hover:text-zinc-300 transition-colors">
                Privacy Policy
            </Link>
            .
        </p>
        </div>
    </div>
    </div>
    );
}

export default Register;