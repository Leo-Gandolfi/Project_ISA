export interface RoleUserPortal {
  id: string;
  name: string;
}

export interface UserPortalIntegration {
  id: string;
  employeeId: string;
  userName: string | null;
  token: string;
  roles: RoleUserPortal[];
  emailRecoveryPassword: string | null;
  emailConfirmed: boolean;
}

export interface UserPortal {
  id: string;
  userName: string;
  roles: RoleUserPortal[];
}

export interface EmployeePortal {
  id: string;
  birthDate: string;
  businessUnitId: string;
  name: string;
}

export interface CurrentUser {
  id: string;
  sso_id: string | null;
  roles: string[];
  userVersion: number,
}
