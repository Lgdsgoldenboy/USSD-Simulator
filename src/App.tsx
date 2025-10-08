// src/App.tsx
import { useState } from "react";
import "./App.css";

type UssdReq = {
  messageType: string;   // "0", "1", "2", etc.
  msisdn: string;
  serviceCode: string;
  ussdString: string;
  sessionId?: string;
};

type UssdResp = {
  messageType: string;
  msisdn: string;
  serviceCode: string;
  ussdString: string;
  sessionId?: string;
};

function App() {
  const [msisdn] = useState("2348012345678");
  const [serviceCode] = useState("1234");
  const [sessionId, setSessionId] = useState<string>("");
  const [input, setInput] = useState("");
  const [lastResp, setLastResp] = useState<UssdResp | null>(null);

  const sendUssd = async (msgType: string) => {
    const req: UssdReq = {
      messageType: msgType,
      msisdn,
      serviceCode,
      ussdString: input,
    };
    if (sessionId) {
      req.sessionId = sessionId;
    }

  // Use local network IP for backend access from other devices
  const response = await fetch("http://10.0.2.15:4000/ussd", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const respJson: UssdResp = await response.json();
    setLastResp(respJson);

    // Keep sessionId for future continuity
    if (respJson.sessionId) {
      setSessionId(respJson.sessionId);
    }
  };

  const handleStart = () => {
    setInput(serviceCode); // dialing the code
    sendUssd("0");
  };

  const handleContinue = () => {
    sendUssd("1");
  };

  return (
    <div className="app">
      <h1>USSD Simulator</h1>

      {!lastResp && (
        <div>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter USSD code"
          />
          <button onClick={handleStart}>Start Session</button>
        </div>
      )}

      {lastResp && (
        <div>
          <pre>{JSON.stringify(lastResp, null, 2)}</pre>
          {lastResp.messageType === "1" && (
            <>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Reply..."
              />
              <button onClick={handleContinue}>Send</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
