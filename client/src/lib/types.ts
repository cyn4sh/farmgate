export type Role = 'FARMER' | 'BUYER' | 'ADMIN'

export interface User {
  id: number
  name: string
  role: Role
}

export interface LoginResponse {
  access_token: string
  user: User
}