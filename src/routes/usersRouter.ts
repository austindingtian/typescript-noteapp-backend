import express, { Request, Response } from 'express';
import { deleteUser, getAllUsersWithNotes, getUserById, registerUser } from "../services/userService.js";
import { UserCredentials, User } from '../utils/types.js';
import { errorMiddleware, UserCredentialsParser } from '../utils/middleware.js';
const router = express.Router();

router.post('/', UserCredentialsParser, async(req: Request<unknown, unknown, UserCredentials>, res: Response<User>) => {
  const user = await registerUser(req.body);
  res.status(201).json(...user);
});

router.get('/', async (_req, res: Response<User[]>) => {
  const users = await getAllUsersWithNotes();
  res.status(200).json(users);
});

router.get('/:id', async (req, res: Response<User>) => {
  const user = await getUserById(Number(req.params.id));

  if (!user) {
    res.sendStatus(404);
  }
  res.status(200).json(user);
});

router.delete('/:id', async (req, res) => {
  await deleteUser(Number(req.params.id));
  res.status(204).end();
});

router.use(errorMiddleware);

export default router;
