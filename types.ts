
export interface Employee {
  id: string;
  name: string;
  position: string;
}

export interface AssignedEmployee extends Employee {
  assignmentId: string;
  x: number;
  y: number;
  inTime: string;
  outTime: string;
}

export enum Shift {
  Morning = 'Morning',
  Afternoon = 'Afternoon',
  Night = 'Night',
}

export type Assignments = {
  [key in Shift]: AssignedEmployee[];
};