export class UserEntity {
  id!: string;
  name!: string;
  email!: string;
  password!: string;
  status!: 'active' | 'inactive' | 'banned';
  created_at!: Date;
  updated_at!: Date;

  constructor(data: Partial<UserEntity>) {
    Object.assign(this, data);
  }
}
