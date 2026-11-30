export type JwtPayload = {
  sub: string; // user id
  email: string;
  iat: number;
  exp: number;
};

export type RequestUser = { id: string; email: string; fullName: string };
