import { useAuthContext } from "@/context/AuthContext";
import { Modal, Button, Stack, Text } from "@mantine/core";
import { useState } from "react";
import Image from "next/image";

type LoginProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const Login = ({ isOpen, onClose }: LoginProps) => {
  /** State */
  const [googleError, setGoogleError] = useState<string | null>(null);

  /** Context */
  const { handleGoogleLogin, isAuthLoading } = useAuthContext();

  /** Handlers */
  const handleLoginWithGoogle = async () => {
    try {
      await handleGoogleLogin();
      onClose();
    } catch (error) {
      setGoogleError("Error logging in with Google.");
    }
  };

  return (
    <>
      <Modal opened={isOpen} onClose={onClose} title="Log In / Sign Up">
        <Stack className="items-center">
          <Text size="md" c="dimmed" className="text-center">
            Sign in to your account or create a new one to continue.
          </Text>
          <Button
            variant="default"
            leftSection={
              <Image
                src="/assets/misc/google.png"
                alt="Google Logo"
                width={35}
                height={25}
              />
            }
            fullWidth
            size="lg"
            onClick={handleLoginWithGoogle}
            loading={isAuthLoading}
          >
            Continue with Google
          </Button>
          <Text size="sm" color="dimmed" className="text-center">
            By continuing, you agree to our{" "}
            <a href="/terms" className="text-blue-500 hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="text-blue-500 hover:underline">
              Privacy Policy
            </a>
            .
          </Text>
        </Stack>
      </Modal>
    </>
  );
};
