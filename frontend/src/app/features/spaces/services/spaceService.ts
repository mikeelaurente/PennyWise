import apiClient from '../../../shared/api/apiClient';
import type {
  Space,
  CreateSpaceInput,
  UpdateSpaceInput,
  InviteMemberInput,
  UpdateMemberRoleInput,
  PaginatedSpaces,
} from '../types';

export const spaceService = {
  // Get all spaces for current user
  async getAllSpaces(search?: string, type?: string, page = 1, limit = 20) {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (type) params.append('type', type);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await apiClient<PaginatedSpaces>(
      `/spaces?${params}`,
      { method: 'GET' },
    );
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to load spaces');
  },

  // Get space by ID with members
  async getSpaceById(spaceId: number) {
    const response = await apiClient<Space>(`/spaces/${spaceId}`, {
      method: 'GET',
    });
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to load space');
  },

  // Create a new space
  async createSpace(input: CreateSpaceInput) {
    const response = await apiClient<Space>('/spaces', {
      method: 'POST',
      body: input as unknown as Record<string, unknown>,
    });
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create space');
  },

  // Update space details (name, type)
  async updateSpace(spaceId: number, input: UpdateSpaceInput) {
    const response = await apiClient<Space>(`/spaces/${spaceId}`, {
      method: 'PATCH',
      body: input as unknown as Record<string, unknown>,
    });
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update space');
  },

  // Join a space (for members joining with an invite link or code)
  async joinSpace(spaceId: number) {
    const response = await apiClient<{ space_id: number; user_id: number; role: string }>(
      `/spaces/${spaceId}/join`,
      { method: 'POST', body: {} },
    );
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to join space');
  },

  // Invite a user to the space (owner only)
  async inviteMember(spaceId: number, input: InviteMemberInput) {
    const response = await apiClient(
      `/spaces/${spaceId}/members`,
      { method: 'POST', body: input as unknown as Record<string, unknown> },
    );
    if (response.status === 'success') {
      return response.data;
    }
    throw new Error(response.message || 'Failed to invite member');
  },

  // Update a member's role (owner only)
  async updateMemberRole(
    spaceId: number,
    userId: number,
    input: UpdateMemberRoleInput,
  ) {
    const response = await apiClient(
      `/spaces/${spaceId}/members/${userId}`,
      { method: 'PATCH', body: input as unknown as Record<string, unknown> },
    );
    if (response.status === 'success') {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update member role');
  },

  // Remove a member from space (owner only)
  async removeMember(spaceId: number, userId: number) {
    const response = await apiClient(
      `/spaces/${spaceId}/members/${userId}`,
      { method: 'DELETE' },
    );
    if (response.status === 'success') {
      return;
    }
    throw new Error(response.message || 'Failed to remove member');
  },

  // Leave the space (member only, owner cannot leave)
  async leaveSpace(spaceId: number) {
    const response = await apiClient(`/spaces/${spaceId}/leave`, {
      method: 'POST',
      body: {},
    });
    if (response.status === 'success') {
      return;
    }
    throw new Error(response.message || 'Failed to leave space');
  },
};
