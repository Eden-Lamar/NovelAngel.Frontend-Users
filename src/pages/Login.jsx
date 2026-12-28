import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { FaRegEyeSlash, FaRegEye } from "react-icons/fa";
import api from "../api/axiosInstance";
import { useAuth } from "../context/useAuth";

const schema = yup.object().shape({
    email: yup
        .string()
        .email("Please enter a valid email address")
        .required("Email is required"),
    password: yup
        .string()
        .min(8, "Password must be at least 8 characters")
        .required("Password is required"),
});

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const notice = location.state?.notice;
    const { login, loading, setAuth } = useAuth();
    const [serverError, setServerError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
        setGoogleLoading(true);

        api
        .get("/user/profile", {
            headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
            const user = res.data.data;
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            setAuth({ token, user });
            navigate("/");
        })
        .catch(() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            delete api.defaults.headers.common["Authorization"];
            setServerError("Failed to complete Google sign-in. Please try again.");
        })
        .finally(() => {
            setGoogleLoading(false);
        });
    }
    }, [navigate, setAuth]);

  const onSubmit = async (data) => {
    setServerError("");

    const result = await login(data.email, data.password);

    if (result.success) {
      const lastVisited = sessionStorage.getItem("lastVisited");
      if (lastVisited === "/login" || lastVisited === "/signup") {
        navigate("/");
      } else if (lastVisited) {
        navigate(lastVisited);
      } else {
        navigate("/");
      }
      sessionStorage.removeItem("lastVisited");
    } else {
      setServerError(result.error || "Invalid email or password.");
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/user/auth/google`;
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
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Log in to continue your reading journey
            </p>
          </div>
        </div>

        {/* Notice (e.g. after a password reset) */}
        {notice && !serverError && (
          <div
            role="status"
            className="rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-400"
          >
            {notice}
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
            autoComplete="current-password"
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

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm text-zinc-400 hover:text-gold transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            radius="full"
            size="lg"
            isLoading={loading}
            className="w-full bg-gold text-black font-bold mt-2"
          >
            {loading ? "Signing in..." : "Log in"}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 text-xs text-zinc-500">
            <div className="flex-1 h-px bg-white/10" />
            <span>or</span>
            <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Google Sign In */}
        <Button
            variant="bordered"
            radius="full"
            size="lg"
            isDisabled={googleLoading}
            isLoading={googleLoading}
            className="w-full border-white/15 hover:border-white/30 text-white font-semibold"
            startContent={
            !googleLoading && (
              <img
                alt="Google logo"
                loading="lazy"
                width="18"
                height="18"
                decoding="async"
                src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
              />
            )
          }
          onPress={handleGoogleSignIn}
        >
          Continue with Google
        </Button>

        {/* Footer Links */}
        <div className="space-y-3 text-center pt-1">
          <p className="text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link
                to="/signup"
                className="text-white font-semibold underline underline-offset-4 hover:text-gold transition-colors"
            >
              Sign up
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

export default Login;