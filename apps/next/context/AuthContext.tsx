import { createContext, useContext, ReactNode, Suspense } from "react";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCustomToken,
  type Auth,
  type User,
} from "firebase/auth";

import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { GetAuthResponse } from "@/data/auth/useGetAuth";
import { apiClient } from "@/utils/apiClient";

const provider = new GoogleAuthProvider();

type AuthContextType = {
  user?: GetAuthResponse;
  isAuthLoading: boolean;
  isFetching: boolean;
  token?: string;
  firebaseUser?: User;
  handleLogout: () => Promise<void>;
  handleReauth: () => void;
  handleGoogleLogin: () => Promise<void>;
  handleOtpLogin: (otp: string) => Promise<void>;
} | null;

const AuthContext = createContext<AuthContextType>(null);

// A custom hook to access the AuthContext
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};

type AuthProviderProps = {
  children: ReactNode;
  auth: Auth; // Firebase Auth instance
};

export const AuthProvider = ({ children, auth }: AuthProviderProps) => {
  const queryClient = useQueryClient();

  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string | undefined>();

  const fetchUserData = async (
    authToken: string
  ): Promise<GetAuthResponse> =>
    apiClient.get("/auth", {
      additionalHeaders: {
        Authorization: authToken,
      },
    });

  const { data: user, isFetching } = useQuery({
    queryKey: ["auth"],
    queryFn: () => fetchUserData(token ?? ""),
    enabled: !!token,
    staleTime: 60 * 15000, // 15 minutes
  });

  const handleLogout = async () => {
    await auth.signOut();
    queryClient.removeQueries();
    window.location.reload();
  };

  const handleReauth = () => {
    queryClient.removeQueries({ queryKey: ["auth"] });
  }

  const handleOtpLogin = async (otp: string) => {
    const verifyRes = await apiClient.post("/auth/otp/verify", {
      body: { otp },
    });
    if (verifyRes.token) {
      await signInWithCustomToken(auth, verifyRes.token);
    }
  };

  const handleGoogleLogin = async () => {
    await signInWithPopup(auth, provider);
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (fbUser) => {
      if (fbUser) {
        setIsAuthLoading(true);
        const fbToken = await fbUser.getIdToken();
        setToken(fbToken);
        setIsAuthLoading(false);
      } else {
        queryClient.removeQueries({ queryKey: ["auth"] });
        setIsAuthLoading(false);
      }
    });

    // Clean up the listener only on component unmount for client-side rendering
    return () => {
      unsubscribe();
    };
  }, [token, user, queryClient]);

  /** Refresh token every 30 minutes */
  useEffect(() => {
    const interval = setInterval(
      async () => {
        const { currentUser } = auth;
        if (currentUser) {
          const freshToken = await currentUser.getIdToken(true);
          setToken(freshToken); // Update token in context
        }
      },
      30 * 60 * 1000
    ); // 30 minutes

    return () => clearInterval(interval); // Clean up on unmount
  }, []);

  const authState = {
    user,
    isAuthLoading: isAuthLoading || isFetching,
    isFetching,
    token,
    handleGoogleLogin,
    handleOtpLogin,
    handleLogout,
    handleReauth
  };

  return (
    <AuthContext.Provider value={authState}>
      <Suspense fallback={null}>{children}</Suspense>
    </AuthContext.Provider>
  );
};
