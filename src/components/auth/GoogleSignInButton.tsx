"use client";

import { AlertCircle } from "lucide-react";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { publicEnv } from "@/utilities/env";

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (options: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              width?: number;
              text?: string;
              shape?: string;
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => Promise<void>;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);

  const renderGoogleButton = useCallback(() => {
    if (!publicEnv.googleClientId || !buttonContainerRef.current) return;
    const googleId = window.google?.accounts?.id;
    if (!googleId) return;

    googleId.initialize({
      client_id: publicEnv.googleClientId,
      callback: (response) => {
        if (response.credential) {
          void onCredential(response.credential);
        }
      },
    });

    buttonContainerRef.current.innerHTML = "";
    googleId.renderButton(buttonContainerRef.current, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: "continue_with",
    });
  }, [onCredential]);

  useEffect(() => {
    if (scriptLoaded) {
      renderGoogleButton();
    }
  }, [scriptLoaded, renderGoogleButton]);

  if (!publicEnv.googleClientId) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            setConfigError(
              "Google Sign-In requires NEXT_PUBLIC_GOOGLE_CLIENT_ID in client/.env.local and GOOGLE_CLIENT_ID in server/.env."
            )
          }
          className="btn btn-outline w-full border-base-300 text-base-content"
        >
          Continue with Google
        </button>
        {configError && (
          <p className="flex items-start gap-2 rounded-lg bg-warning/15 p-2.5 text-xs text-base-content/80">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <span>{configError}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      <div
        ref={buttonContainerRef}
        className={`flex justify-center ${disabled ? "pointer-events-none opacity-60" : ""}`}
      />
    </div>
  );
}
