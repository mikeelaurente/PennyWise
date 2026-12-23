export type SpaceType = 'individual' | 'shared';
export type MemberRole = 'owner' | 'member';

export interface SpaceMember {
  user_id: number;
  space_id: number;
  role: MemberRole;
  user: {
    id: number;
    full_name: string;
    email: string;
  };
}

export interface Space {
  id: number;
  name: string;
  type: SpaceType;
  created_by_user_id: number;
  created_at: string;
  members?: SpaceMember[];
}

export interface CreateSpaceInput {
  name: string;
  type: SpaceType;
}

export interface UpdateSpaceInput {
  name?: string;
  type?: SpaceType;
}

export interface InviteMemberInput {
  userId: number;
}

export interface UpdateMemberRoleInput {
  role: MemberRole;
}

// PaginatedSpaces is returned as an array
export type PaginatedSpaces = Space[];
