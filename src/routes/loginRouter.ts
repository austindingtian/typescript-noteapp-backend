import express, { Request, Response } from 'express';
// import { deleteUser, getAllUsersWithNotes, getUserById, registerUser } from "../services/userService.js";
// import { NewUser, User } from '../utils/types.js';
import { errorMiddleware, UserCredentialsParser} from '../utils/middleware.js';
import { getUserByUsername } from '../services/userService.js';
import { UserCredentials} from '../utils/types.js';
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import { SECRET } from '../utils/config.js';

const router = express.Router();

router.post('/', UserCredentialsParser, async ( request: Request<unknown, unknown, UserCredentials>, response: Response ) => {
  const { username, password } = request.body;

  const user = await getUserByUsername(username);
  const passwordCorrect = user === undefined
    ? false
    : await bcrypt.compare(password, user.passwordHash);
  
  if(!(user && passwordCorrect)) {
    return response.status(401).json({ error: 'invalid username or password'});
  }

  const userFortoken = {
    username: user.username,
    id: user.id
  };

  const token = jwt.sign(userFortoken, SECRET!, {expiresIn: 60*60}); 
  console.log(jwt.verify(token, SECRET!));
  
  return response.status(200).send({token, username: user.username, name: user.name});
});

router.use(errorMiddleware);

export default router;