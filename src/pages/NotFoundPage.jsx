import React from "react";
import Button from "../components/ui/Button";
import { SITE } from "../config/site";

const NotFoundPage = () => {
  return (
    <>
      <title>{`404 — Page Not Found | ${SITE.name}`}</title>
      <meta
        name="description"
        content={`The requested page could not be found on ${SITE.name}.`}
      />
      <meta name="robots" content="noindex" />
      <main className="bg-black text-white min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center relative overflow-hidden pt-16 pb-16 px-6 text-center font-sans selection:bg-lime selection:text-black">
        <div className="absolute inset-0 pointer-events-none bg-grid opacity-40" />
        <div className="absolute inset-x-0 bottom-0 h-80 pointer-events-none glow-lime" />

        <div className="relative z-10 flex flex-col items-center max-w-lg">
          <p className="font-mono text-lime uppercase tracking-[0.3em] text-xs font-medium mb-4">
            404 // NOT FOUND
          </p>

          <h1 className="text-7xl sm:text-9xl font-semibold tracking-tight text-white leading-none mb-4">
            404
          </h1>

          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-4">
            Page not found
          </h2>

          <p className="text-mist max-w-md mx-auto mb-10 text-base leading-relaxed">
            The page you requested does not exist or has been moved.
          </p>

          <Button to="/" variant="primary">
            Back to Home
          </Button>
        </div>
      </main>
    </>
  );
};

export default NotFoundPage;
