import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// USSD session handler
app.post('/ussd', (req: Request, res: Response) => {
  const { messageType, msisdn, serviceCode, ussdString, sessionId } = req.body;

  // Acceptable service codes
  const validServiceCodes = ['1234', '*1234#'];

  let response: any = {
    messageType: '1',
    msisdn,
    serviceCode,
    ussdString: '',
    sessionId: sessionId || `${Date.now()}-${Math.floor(Math.random()*10000)}`
  };

  if (messageType === '0') {
    // Only accept valid service codes
    if (validServiceCodes.includes(ussdString)) {
      response.ussdString = 'Welcome!\n1. Option 1\n2. Option 2\n3. Cancel';
    } else {
      response.ussdString = 'Incorrect ussd code.';
      response.messageType = '2';
    }
  } else if (messageType === '1') {
    if (ussdString === '1') {
      response.ussdString = 'You selected Option 1.';
      response.messageType = '2'; // End session
    } else if (ussdString === '2') {
      response.ussdString = 'You selected Option 2.';
      response.messageType = '2'; // End session
    } else if (ussdString === '3' || ussdString === 'Cancel') {
      response.ussdString = 'Session has been cancelled.';
      response.messageType = '4'; // Cancel session
    } else {
      response.ussdString = 'Invalid option selected.';
      response.messageType = '2'; // End session
    }
  } else {
    response.ussdString = 'Invalid message type.';
    response.messageType = '2';
  }

  res.json(response);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`USSD backend listening on port ${PORT}`);
});
