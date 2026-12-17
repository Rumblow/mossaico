/// <reference types="vite/client" />
import {
  Article,
  ArticleStatus,
  ArticleWorkshopResponse,
  Block,
  BlockType,
  Issue,
  IssueBundleResponse,
  IssueCoverConfig,
  IssueExportTree,
  IssueStatus,
  SourceNote,
  Theme,
  ThemesListResponse,
  ThemeTokens,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    let errorMessage = `Error HTTP ${response.status}`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) {
        errorMessage = payload.error;
      }
    } catch {
      // Ignorar si no es JSON
    }
    throw new ApiError(errorMessage, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const mossaicoApi = {
  /* ---------------- /api/issues ---------------- */
  listIssues(): Promise<Issue[]> {
    return request<Issue[]>('/issues');
  },

  getActiveIssue(): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>('/issues/active');
  },

  getIssue(issueId: string): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>(`/issues/${encodeURIComponent(issueId)}`);
  },

  createIssue(payload: {
    title: string;
    issue_number?: number;
    status?: IssueStatus;
    publication_id?: string;
    cover?: IssueCoverConfig;
  }): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>('/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateIssue(
    issueId: string,
    payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>> & {
      cover?: IssueCoverConfig;
    }
  ): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>(`/issues/${encodeURIComponent(issueId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateIssueCover(
    issueId: string,
    cover: IssueCoverConfig
  ): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>(
      `/issues/${encodeURIComponent(issueId)}/cover`,
      {
        method: 'PUT',
        body: JSON.stringify(cover),
      }
    );
  },

  reorderIssueArticles(issueId: string, orderedIds: string[]): Promise<IssueBundleResponse> {
    return request<IssueBundleResponse>(
      `/issues/${encodeURIComponent(issueId)}/articles/reorder`,
      {
        method: 'PUT',
        body: JSON.stringify({ orderedIds }),
      }
    );
  },

  /* ---------------- /api/themes ---------------- */
  listThemes(): Promise<ThemesListResponse> {
    return request<ThemesListResponse>('/themes');
  },

  setActiveTheme(
    themeId: string,
    publicationId?: string
  ): Promise<{ publication_id: string; active_theme: Theme }> {
    return request<{ publication_id: string; active_theme: Theme }>('/themes/active', {
      method: 'PUT',
      body: JSON.stringify({ theme_id: themeId, publication_id: publicationId }),
    });
  },

  updateThemeTokens(
    themeId: string,
    payload: {
      name?: string;
      typography?: Partial<ThemeTokens['typography']>;
      spacing?: Partial<ThemeTokens['spacing']>;
      surfaces?: Partial<ThemeTokens['surfaces']>;
      ink?: Partial<ThemeTokens['ink']>;
      accent?: Partial<ThemeTokens['accent']>;
      graphic_style?: Partial<NonNullable<ThemeTokens['graphic_style']>>;
    }
  ): Promise<Theme> {
    return request<Theme>(`/themes/${encodeURIComponent(themeId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  cloneTheme(
    sourceThemeId: string,
    name?: string,
    activate = true
  ): Promise<Theme> {
    return request<Theme>('/themes/clone', {
      method: 'POST',
      body: JSON.stringify({ source_theme_id: sourceThemeId, name, activate }),
    });
  },

  /* ---------------- /api/articles ---------------- */
  listArticles(issueId?: string): Promise<Article[]> {
    const query = issueId ? `?issueId=${encodeURIComponent(issueId)}` : '';
    return request<Article[]>(`/articles${query}`);
  },

  getArticleWorkshop(articleId: string): Promise<ArticleWorkshopResponse> {
    return request<ArticleWorkshopResponse>(`/articles/${encodeURIComponent(articleId)}`);
  },

  createArticle(payload: {
    issue_id: string;
    title: string;
    thesis?: string;
    status?: ArticleStatus;
    createInitialBlock?: boolean;
  }): Promise<ArticleWorkshopResponse> {
    return request<ArticleWorkshopResponse>('/articles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateArticle(
    articleId: string,
    payload: Partial<Pick<Article, 'title' | 'thesis' | 'status'>>
  ): Promise<Article> {
    return request<Article>(`/articles/${encodeURIComponent(articleId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteArticle(articleId: string): Promise<void> {
    return request<void>(`/articles/${encodeURIComponent(articleId)}`, {
      method: 'DELETE',
    });
  },

  reorderArticleBlocks(articleId: string, orderedIds: string[]): Promise<Block[]> {
    return request<Block[]>(
      `/articles/${encodeURIComponent(articleId)}/blocks/reorder`,
      {
        method: 'PUT',
        body: JSON.stringify({ orderedIds }),
      }
    );
  },

  /* ---------------- /api/blocks ---------------- */
  listBlocks(articleId: string): Promise<Block[]> {
    return request<Block[]>(`/blocks?articleId=${encodeURIComponent(articleId)}`);
  },

  createBlock(payload: {
    article_id: string;
    block_type: BlockType;
    content?: unknown;
    after_block_id?: string;
  }): Promise<Block> {
    return request<Block>('/blocks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateBlock(
    blockId: string,
    payload: {
      block_type?: BlockType;
      content?: unknown;
    }
  ): Promise<Block> {
    return request<Block>(`/blocks/${encodeURIComponent(blockId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  moveBlock(blockId: string, direction: 'up' | 'down'): Promise<Block[]> {
    return request<Block[]>(`/blocks/${encodeURIComponent(blockId)}/move`, {
      method: 'POST',
      body: JSON.stringify({ direction }),
    });
  },

  deleteBlock(blockId: string): Promise<void> {
    return request<void>(`/blocks/${encodeURIComponent(blockId)}`, {
      method: 'DELETE',
    });
  },

  /* ---------------- /api/notes ---------------- */
  listNotes(articleId: string): Promise<SourceNote[]> {
    return request<SourceNote[]>(`/notes?articleId=${encodeURIComponent(articleId)}`);
  },

  createNote(payload: { article_id: string; body: string }): Promise<SourceNote> {
    return request<SourceNote>('/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateNote(noteId: string, payload: { body: string }): Promise<SourceNote> {
    return request<SourceNote>(`/notes/${encodeURIComponent(noteId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteNote(noteId: string): Promise<void> {
    return request<void>(`/notes/${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
    });
  },

  /* ---------------- /api/export ---------------- */
  getExportTree(issueId?: string): Promise<IssueExportTree> {
    const path = issueId ? `/export/issues/${encodeURIComponent(issueId)}` : '/export';
    return request<IssueExportTree>(path);
  },
};
