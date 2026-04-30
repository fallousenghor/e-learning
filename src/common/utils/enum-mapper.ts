/**
 * Utilitaire de mappage entre énumérations backend et frontend
 * Frontend attend des valeurs minuscules (admin, professor, student)
 * Backend utilise des valeurs upperCase (ADMIN, FORMATEUR, APPRENANT)
 */

import { UserRole, UserStatus } from "src/utils/enums";


export class EnumMapper {
  /**
   * Convertir un rôle backend en rôle frontend
   */
  static mapUserRole(
    backendRole: UserRole | string,
  ): 'admin' | 'professor' | 'student' {
    switch (backendRole) {
      case UserRole.ADMIN:
      case 'ADMIN':
        return 'admin';
      case UserRole.FORMATEUR:
      case 'FORMATEUR':
        return 'professor';
      case UserRole.APPRENANT:
      case 'APPRENANT':
        return 'student';
      case UserRole.RESPONSABLE_DOMAINE:
      case 'RESPONSABLE_DOMAINE':
        return 'professor'; // Domain manager acts like professor
      default:
        return 'student';
    }
  }

  /**
   * Convertir un statut backend en statut frontend
   */
  static mapUserStatus(
    backendStatus: UserStatus | string,
  ): 'active' | 'inactive' {
    switch (backendStatus) {
      case UserStatus.ACTIVE:
      case 'ACTIVE':
        return 'active';
      case UserStatus.INACTIVE:
      case UserStatus.SUSPENDED:
      case 'INACTIVE':
      case 'SUSPENDED':
        return 'inactive';
      case UserStatus.GRADUATED:
      case 'GRADUATED':
        return 'active';
      default:
        return 'inactive';
    }
  }

  /**
   * Générer un avatar court (initiales) à partir du full name
   */
  static generateAvatar(firstName?: string, lastName?: string): string {
    if (!firstName && !lastName) return '?';
    const first = firstName?.charAt(0)?.toUpperCase() || '';
    const last = lastName?.charAt(0)?.toUpperCase() || '';
    return `${first}${last}`.slice(0, 2);
  }

  /**
   * Formater un nom complet
   */
  static formatFullName(firstName?: string, lastName?: string): string {
    const parts = [firstName, lastName].filter(Boolean);
    return parts.join(' ') || 'Unknown';
  }

  /**
   * Formater une date en ISO string
   */
  static formatDate(date: Date | string | null | undefined): string {
    if (!date) return '';
    if (typeof date === 'string') return date;
    return new Date(date).toISOString().split('T')[0];
  }

  /**
   * Générer une couleur basée sur un hash de l'ID
   */
  static generateColorFromId(id: string): string {
    const colors = [
      '#06b6d4', // cyan (teal)
      '#fbbf24', // amber (gold)
      '#3b82f6', // blue (info)
      '#ef4444', // red
      '#10b981', // emerald (success)
      '#f59e0b', // orange
      '#8b5cf6', // purple
      '#ec4899', // pink
    ];
    const hash = id.split('').reduce((h, c) => h + c.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }
}
