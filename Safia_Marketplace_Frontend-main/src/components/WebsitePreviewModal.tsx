import { useEffect, useState, useRef, useCallback } from 'react';
import { X, ExternalLink, Loader2, Globe } from 'lucide-react';

interface WebsitePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  websiteUrl: string;
  productName: string;
  productImage?: string;
}

export default function WebsitePreviewModal({
  isOpen,
  onClose,
  websiteUrl,
  productName,
  productImage,
}: WebsitePreviewModalProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setIframeError(false);
      setIsVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
      document.body.style.overflow = 'hidden';
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setIsLoading(true);
      }, 500);
      document.body.style.overflow = '';
      return () => clearTimeout(timer);
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  const handleIframeLoad = useCallback(() => {
    // The iframe loaded — but if X-Frame-Options blocked it,
    // the frame will be blank. We detect this: if the iframe
    // has zero dimensions on its content, it's blocked.
    const iframe = iframeRef.current;
    if (iframe) {
      try {
        // Try to access contentDocument — will throw if blocked or cross-origin
        const doc = iframe.contentDocument;
        // If we can access it and it's basically empty, it was blocked
        if (doc && doc.body && doc.body.innerHTML.length < 50) {
          setIframeError(true);
          setIsLoading(false);
          return;
        }
      } catch {
        // Cross-origin — this is expected and GOOD.
        // It means the real site loaded successfully.
      }
    }
    setIsLoading(false);
  }, []);

  // Fallback timeout: if the iframe hasn't loaded after 10s, show error
  useEffect(() => {
    if (!isOpen || !isLoading) return;
    const timer = setTimeout(() => {
      if (isLoading) {
        setIframeError(true);
        setIsLoading(false);
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [isOpen, isLoading]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-6 md:p-12 transition-opacity duration-500 ${
        isAnimating ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal window */}
      <div
        className={`relative w-full max-w-6xl h-[80vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isAnimating
            ? 'scale-100 translate-y-0 opacity-100'
            : 'scale-90 translate-y-12 opacity-0'
        }`}
      >
        {/* Top bar */}
        <div className="flex-shrink-0 bg-gray-100 border-b border-gray-200 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5">
              <button
                onClick={onClose}
                className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-500 transition-colors"
                title="Close"
              />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>

            <div className="flex items-center space-x-2 min-w-0">
              <Globe size={14} className="text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-700 font-medium truncate max-w-[200px] md:max-w-md">
                {productName}
              </span>
            </div>
          </div>

          {/* Center: URL bar */}
          <div className="hidden md:flex items-center flex-1 max-w-lg mx-6">
            <div className="flex items-center w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5">
              <Globe size={12} className="text-gray-400 mr-2 flex-shrink-0" />
              <span className="text-xs text-gray-500 truncate">{websiteUrl}</span>
            </div>
          </div>

          {/* Right: actions */}
          <div className="flex items-center space-x-2">
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 text-gray-600 hover:text-blue-600 text-sm rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ExternalLink size={14} />
              <span className="hidden sm:inline text-xs font-medium">Open</span>
            </a>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 relative overflow-hidden">
          {/* Loading state */}
          {isLoading && !iframeError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10">
              <Loader2 size={32} className="text-blue-600 animate-spin mb-4" />
              <p className="text-gray-500 text-sm font-medium">Loading preview...</p>
              <p className="text-xs text-gray-400 mt-1">{websiteUrl}</p>
            </div>
          )}

          {/* Error / fallback state */}
          {iframeError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 z-10 px-8">
              {productImage && (
                <div className="w-full max-w-2xl mx-auto mb-6">
                  <img
                    src={productImage}
                    alt={productName}
                    className="w-full rounded-2xl shadow-lg object-cover max-h-[40vh]"
                  />
                </div>
              )}
              <Globe size={32} className="text-gray-300 mb-2" />
              <p className="text-gray-600 font-medium text-sm mb-1">
                Preview unavailable
              </p>
              <p className="text-xs text-gray-400 mb-4">
                This site restricts embedded viewing
              </p>
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-xl transition-colors"
              >
                <ExternalLink size={16} />
                <span>Visit Website</span>
              </a>
            </div>
          )}

          {/* Iframe — loads the real website directly */}
          <iframe
            ref={iframeRef}
            src={websiteUrl}
            title={`Preview of ${productName}`}
            className={`w-full h-full border-0 transition-opacity duration-300 ${
              isLoading || iframeError ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={handleIframeLoad}
            referrerPolicy="no-referrer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
          />
        </div>
      </div>
    </div>
  );
}
