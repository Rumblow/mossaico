import { ExportedArticleNode, IssueExportTree } from '../types';

/**
 * Serializa el árbol completo y normalizado de una edición en JSON estructurado
 * (incluyendo publicación, tokens del tema, metadatos del número, artículos ordenados, bloques y notas de síntesis).
 */
export function buildIssueJsonPayload(tree: IssueExportTree): string {
  const normalized: IssueExportTree = {
    ...tree,
    exported_at: new Date().toISOString(),
    articles: tree.articles
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((article) => ({
        ...article,
        blocks: article.blocks.slice().sort((a, b) => a.sort_order - b.sort_order),
        source_notes: article.source_notes.slice(),
      })),
  };

  return JSON.stringify(normalized, null, 2);
}

/**
 * Serializa un artículo individual con sus bloques semánticos y notas de síntesis
 */
export function buildSingleArticleJsonPayload(
  tree: Pick<IssueExportTree, 'publication' | 'issue' | 'theme' | 'schema_version'>,
  article: ExportedArticleNode
): string {
  const payload = {
    exported_at: new Date().toISOString(),
    schema_version: tree.schema_version,
    publication: tree.publication,
    issue: tree.issue,
    theme_id: tree.theme.id,
    article: {
      ...article,
      blocks: article.blocks.slice().sort((a, b) => a.sort_order - b.sort_order),
      source_notes: article.source_notes.slice(),
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function downloadIssueJson(tree: IssueExportTree): void {
  const json = buildIssueJsonPayload(tree);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const filename = `${tree.publication.slug}-edicion-${tree.issue.issue_number}-backup.json`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
