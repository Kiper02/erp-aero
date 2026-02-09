import { prisma } from "../lib/prisma";
import { ICreateUser } from "../types/user.type";
import { hash } from "argon2";

class UserService {
  public async create(user: ICreateUser) {
    const { id, password } = user;

    return prisma.user.create({
      data: {
        password: await hash(password),
        id,
      },
    });
  }

  public async findById(id: string) {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }
}

const userService = new UserService();
export default userService;
