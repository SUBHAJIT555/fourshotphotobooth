import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { IoMdClose } from "react-icons/io";
import shlogo from "../assets/logo/logo/talabat-icon.svg";
import { boothBtn } from "../utils/boothButton";

type QRModalProps = {
  isOpen?: boolean;
  onClose: () => void;
  data?: string;
  message?: string;
};

const QRModal = ({ isOpen, onClose, data, message }: QRModalProps) => {
  const [error, setError] = useState<string | null>(null);
  const [qrValue, setQrValue] = useState("");

  const MAX_QR_LENGTH = 4296;

  const isUrl = (str: string | undefined) => {
    if (!str) return false;
    return str.startsWith("http://") || str.startsWith("https://");
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
      setError(null);

      if (!data) {
        setQrValue("");
        setError(null);
      } else if (isUrl(data)) {
        setQrValue(data);
        setError(null);
      } else if (data.length > MAX_QR_LENGTH) {
        if (data.startsWith("data:image")) {
          setError(
            "Image data is too large for QR code. Please use the download option instead.",
          );
          setQrValue("");
        } else {
          setError("Data is too long to encode in a QR code.");
          setQrValue("");
        }
      } else {
        setQrValue(data);
        setError(null);
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose, data]);

  const handleDownload = () => {
    if (data && data.startsWith("data:image")) {
      const link = document.createElement("a");
      link.href = data;
      link.download = `talabat-photobooth-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="flex fixed inset-0 z-50 justify-center items-center p-4 bg-black bg-opacity-70 "
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl px-10 pb-10 pt-14 transition-all transform bg-[#F4EDE3] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className={boothBtn(
            "absolute -right-4 -top-4 z-10 size-14 p-0 shadow-md md:-right-5 md:-top-5 md:size-16",
          )}
        >
          <IoMdClose className="text-[2rem] text-[#490F12] md:text-[2.5rem]" />
        </button>

        <div className="flex flex-col items-center">
          {error ? (
            <div className="flex flex-col items-center space-y-4 p-6">
              <div className="text-center text-xl font-semibold text-[#FF5900]">
                {error}
              </div>
              {data && data.startsWith("data:image") && (
                <button
                  onClick={handleDownload}
                  className={boothBtn("px-6 py-3 text-base")}
                >
                  Download Image Instead
                </button>
              )}
            </div>
          ) : message ? (
            <div className="p-6 text-center text-xl font-semibold text-[#FF5900]">
              {message}
            </div>
          ) : qrValue ? (
            <QRCodeSVG
              size={560}
              value={qrValue}
              level="H"
              fgColor="#490F12"
              bgColor="#F4EDE3"
              imageSettings={{
                src: shlogo,
                x: undefined,
                y: undefined,
                height: 52,
                width: 52,
                opacity: 1,
                excavate: true,
              }}
            />
          ) : (
            <div className="text-center text-gray-600">No data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRModal;