import dotenv from 'dotenv';
import { sendEmail } from './src/services/emailService.js';

dotenv.config();

const test = async () => {
  const result = await sendEmail(
    'kgodisoaustinleboho@gmail.com', 
    'Resend Test', 
    '<h1>It works!</h1>'
  );
  console.log(result);
};

test();