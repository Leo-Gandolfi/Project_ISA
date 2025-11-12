import { User } from "generated/prisma";

export type UserWithName = User & { name: string };