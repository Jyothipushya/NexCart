
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import { createContext, useContext, useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isAuth, setIsAuth] = useState(false);

  // Save authentication details
  const saveAuth = (data, navigate) => {
    Cookies.set("token", data.token, {
      expires: 15,
      path: "/",
      sameSite: "lax",
      secure: window.location.protocol === "https:",
    });

    setUser(data.user);
    setIsAuth(true);
    navigate("/");
  };

  // Register new user
  async function registerUser(email, password, navigate) {
    if (btnLoading) return;

    setBtnLoading(true);

    try {
      const { data } = await axios.post(
        `${server}/api/user/register`,
        { email, password }
      );

      toast.success(data.message || "Registration successful");
      saveAuth(data, navigate);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed"
      );
    } finally {
      setBtnLoading(false);
    }
  }

  // Login existing user
  async function loginUser(email, password, navigate) {
    if (btnLoading) return;

    setBtnLoading(true);

    try {
      const { data } = await axios.post(
        `${server}/api/user/login`,
        { email, password }
      );

      toast.success(data.message || "Login successful");
      saveAuth(data, navigate);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed"
      );
    } finally {
      setBtnLoading(false);
    }
  }

  // Fetch logged-in user
  async function fetchUser(signal) {
    const token = Cookies.get("token");

    if (!token) {
      setUser(null);
      setIsAuth(false);
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.get(
        `${server}/api/user/me`,
        {
          headers: { token },
          signal,
        }
      );

      setUser(data);
      setIsAuth(true);
    } catch (error) {
      if (axios.isCancel(error)) return;

      // Clear token only when authentication is invalid
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        Cookies.remove("token", { path: "/" });
        setUser(null);
        setIsAuth(false);
      } else {
        // Keep the token if the server is temporarily unavailable
        setIsAuth(false);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  // Logout user
  function logoutUser(navigate, setTotalItem) {
    Cookies.remove("token", { path: "/" });

    setUser(null);
    setIsAuth(false);

    setTotalItem?.(0);
    navigate("/login");

    toast.success("Logged Out Successfully");
  }

  // Check authentication when application loads
  useEffect(() => {
    const controller = new AbortController();

    fetchUser(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        btnLoading,
        isAuth,
        registerUser,
        loginUser,
        logoutUser,
      }}
    >
      {children}
      <Toaster position="top-right" />
    </UserContext.Provider>
  );
};

export const UserData = () => useContext(UserContext);
