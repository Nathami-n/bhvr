import { useEffect, useState } from "react";

export default function UsbDevices() {
  const [devices, setDevices] = useState([]);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!("usb" in navigator)) {
      setError(
        "WebUSB not supported in this browser. Use Chrome, Edge, or Opera."
      );
      return;
    }

    setIsSupported(true);

    navigator.usb
      .getDevices()
      .then((authorized) => {
        console.log("Previously authorized devices:", authorized);
        setDevices(authorized);
      })
      .catch((err) => {
        console.error("Error getting devices:", err);
        setError("Error accessing USB devices");
      });

    // Listen for device connection/disconnection
    const handleConnect = (event) => {
      console.log("Device connected:", event.device);
      setDevices((prev) => {
        const exists = prev.some((d) => d === event.device);
        return exists ? prev : [...prev, event.device];
      });
    };

    const handleDisconnect = (event) => {
      console.log("Device disconnected:", event.device);
      setDevices((prev) => prev.filter((d) => d !== event.device));
    };

    navigator.usb.addEventListener("connect", handleConnect);
    navigator.usb.addEventListener("disconnect", handleDisconnect);

    return () => {
      navigator.usb.removeEventListener("connect", handleConnect);
      navigator.usb.removeEventListener("disconnect", handleDisconnect);
    };
  }, []);

  const connectDevice = async () => {
    try {
      setError(null);

      const device = await navigator.usb.requestDevice({
        filters: [],
      });

      if (device.configuration === null) {
        await device.open();
      }

      console.log("Connected to:", device.productName || "Unknown Device");

      // Add to devices list if not already there
      setDevices((prev) => {
        const exists = prev.some((d) => d === device);
        return exists ? prev : [...prev, device];
      });
    } catch (err) {
      if (err.name === "NotFoundError") {
        setError("No device selected or device not found");
      } else if (err.name === "SecurityError") {
        setError("Security error - make sure you're using HTTPS or localhost");
      } else {
        setError(`Error: ${err.message}`);
      }
      console.warn("Device connection error:", err);
    }
  };

  // Alternative method with specific common device types
  const connectSpecificDevice = async () => {
    try {
      setError(null);

      const device = await navigator.usb.requestDevice({
        filters: [
          { vendorId: 0x2341 }, // Arduino
          { vendorId: 0x1a86 }, // QinHeng Electronics (CH340)
          { vendorId: 0x0403 }, // FTDI
          { vendorId: 0x10c4 }, // Silicon Labs
          { vendorId: 0x1b1c }, // Corsair
          { vendorId: 0x046d }, // Logitech
        ],
      });

      if (device.configuration === null) {
        await device.open();
      }

      console.log("Connected to:", device.productName || "Unknown Device");
      setDevices((prev) => {
        const exists = prev.some((d) => d === device);
        return exists ? prev : [...prev, device];
      });
    } catch (err) {
      setError(`Error: ${err.message}`);
      console.warn("Device connection error:", err);
    }
  };

  const disconnectDevice = async (device) => {
    try {
      if (device.opened) {
        await device.close();
      }
      setDevices((prev) => prev.filter((d) => d !== device));
      console.log("Disconnected from:", device.productName);
    } catch (err) {
      console.warn("Error disconnecting:", err);
    }
  };

  if (!isSupported) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-xl font-bold text-red-800 mb-2">
            WebUSB Not Supported
          </h2>
          <p className="text-red-700">
            Your browser doesn't support WebUSB. Please use:
          </p>
          <ul className="list-disc list-inside mt-2 text-red-700">
            <li>Chrome (recommended)</li>
            <li>Microsoft Edge</li>
            <li>Opera</li>
          </ul>
          <p className="mt-2 text-red-700 text-sm">
            Also ensure you're using HTTPS or localhost.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">USB Device Manager</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="space-y-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-blue-700 text-sm">
            <li>Make sure you're using Chrome, Edge, or Opera</li>
            <li>Ensure you're on HTTPS or localhost</li>
            <li>Connect a USB device to your computer</li>
            <li>Click "Request Any USB Device" to see all available devices</li>
            <li>Select a device from the browser popup</li>
          </ol>
        </div>

        <div className="flex gap-4 flex-wrap">
          <button
            onClick={connectDevice}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            Request Any USB Device
          </button>

          <button
            onClick={connectSpecificDevice}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            Request Common Devices
          </button>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">
          Connected Devices ({devices.length})
        </h3>

        {devices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No devices authorized yet.</p>
            <p className="text-sm mt-2">
              Click "Request Any USB Device" and select a device to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {devices.map((device, index) => (
              <div
                key={device.serialNumber || device.productId || index}
                className="bg-gray-50 border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">
                      {device.productName || "Unknown Device"}
                    </h4>
                    <div className="text-sm text-gray-600 mt-1 space-y-1">
                      <p>
                        Vendor ID: 0x
                        {device.vendorId?.toString(16).padStart(4, "0")}
                      </p>
                      <p>
                        Product ID: 0x
                        {device.productId?.toString(16).padStart(4, "0")}
                      </p>
                      {device.manufacturerName && (
                        <p>Manufacturer: {device.manufacturerName}</p>
                      )}
                      {device.serialNumber && (
                        <p>Serial: {device.serialNumber}</p>
                      )}
                      <p>Status: {device.opened ? "Open" : "Closed"}</p>
                      {device.usbVersionMajor && (
                        <p>
                          USB Version: {device.usbVersionMajor}.
                          {device.usbVersionMinor}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => disconnectDevice(device)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 text-xs text-gray-500">
        <p>
          Note: Devices must be manually selected through the browser's device
          picker.
        </p>
        <p>
          WebUSB requires user interaction and doesn't automatically detect all
          connected devices.
        </p>
      </div>
    </div>
  );
}
