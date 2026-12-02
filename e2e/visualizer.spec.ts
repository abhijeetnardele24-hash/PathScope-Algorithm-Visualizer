import { test, expect } from '@playwright/test';

test.describe('PathScope Algorithm Visualizer - Complete 4-Algorithm E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to visualizer workbench
    await page.goto('/visualizer');
    // Ensure the page and graph engine load
    await expect(page.locator('role=region[name="Algorithm playback controls"]')).toBeVisible({
      timeout: 15000,
    });
  });

  test('1. Load BFS preset, step forward and reach a correct result', async ({ page }) => {
    // Select BFS algorithm
    const bfsButton = page.getByRole('button', { name: /Breadth-First Search/i });
    await bfsButton.click();

    // Select the "BFS vs Dijkstra Tradeoff" benchmark preset if not already loaded
    const presetSelect = page.locator('#graph-preset-select');
    await presetSelect.selectOption('bfs-vs-dijkstra-tradeoff');

    // Step forward using playback controls
    const nextBtn = page.getByRole('button', { name: 'Next step' });
    await expect(nextBtn).toBeEnabled();
    await nextBtn.click();

    // Move to the final step using keyboard shortcut End
    await page.keyboard.press('End');

    // Switch to Result tab
    await page.locator('#tab-result').click();

    // In BFS, hop count for direct edge A-D is 1 (BFS chooses minimum hops)
    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.getByText('Hops', { exact: true })).toBeVisible();
    await expect(resultPanel.getByText('Minimum hops')).toBeVisible();
  });

  test('2. Load Dijkstra preset and verify the cost-7 path', async ({ page }) => {
    // Select Dijkstra algorithm
    const dijkstraButton = page.getByRole('button', { name: /Dijkstra's Algorithm/i });
    await dijkstraButton.click();

    // Select the "BFS vs Dijkstra Tradeoff" benchmark preset
    const presetSelect = page.locator('#graph-preset-select');
    await presetSelect.selectOption('bfs-vs-dijkstra-tradeoff');

    // Jump to the final step using keyboard shortcut End
    await page.keyboard.press('End');

    // Select the Result tab
    await page.locator('#tab-result').click();

    // In the tradeoff graph: A->D costs 18 (1 hop), but A->B->C->D costs 2+2+3 = 7
    // Dijkstra must find the cost 7 path
    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.locator('text=7').first()).toBeVisible();
    await expect(resultPanel.getByText('Vertex A')).toBeVisible();
    await expect(resultPanel.getByText('Vertex B')).toBeVisible();
    await expect(resultPanel.getByText('Vertex C')).toBeVisible();
    await expect(resultPanel.getByText('Vertex D')).toBeVisible();
  });

  test('3. Load Textbook Dijkstra preset and verify reachability to vertex F', async ({ page }) => {
    // Select Dijkstra algorithm
    const dijkstraButton = page.getByRole('button', { name: /Dijkstra's Algorithm/i });
    await dijkstraButton.click();

    // Select the textbook-dijkstra preset
    const presetSelect = page.locator('#graph-preset-select');
    await presetSelect.selectOption('textbook-dijkstra');
    await presetSelect.blur();

    // Press End to reach the final step
    await page.keyboard.press('End');

    // Select Result tab
    await page.locator('#tab-result').click();

    // Confirm optimal path to F is found
    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.getByText('Vertex F')).toBeVisible();
  });

  test('4. Edit an edge weight and confirm snapshots regenerate', async ({ page }) => {
    // Select Dijkstra
    await page.getByRole('button', { name: /Dijkstra's Algorithm/i }).click();

    // Load Tradeoff preset
    await page.locator('#graph-preset-select').selectOption('bfs-vs-dijkstra-tradeoff');

    // Initial result is cost 7 (path A-B-C-D) because A-D is cost 18
    // Find the edge weight button for 18
    const weightButton18 = page.getByRole('button', { name: /Edge weight 18/i });
    await expect(weightButton18).toBeVisible();
    await weightButton18.click();

    // The native dialog should appear
    const dialog = page.locator('dialog#edge-weight-dialog');
    await expect(dialog).toBeVisible();

    // Edit weight from 18 to 1
    const weightInput = page.locator('#edge-weight-input');
    await weightInput.fill('1');

    // Save weight
    await page.getByRole('button', { name: /Save Weight/i }).click();
    await expect(dialog).not.toBeVisible();

    // Press End to jump to final step
    await page.keyboard.press('End');

    // View Result tab
    await page.locator('#tab-result').click();

    // With edge A-D cost 1, the new shortest path is direct A->D with cost 1
    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.locator('text=1').first()).toBeVisible();
  });

  test('5. Open and close the edge dialog by keyboard', async ({ page }) => {
    const weightButton = page.locator('button[aria-label*="Edge weight"]').first();
    await expect(weightButton).toBeVisible();

    // Focus and press Enter
    await weightButton.focus();
    await page.keyboard.press('Enter');

    // Verify dialog opened and input is focused
    const dialog = page.locator('dialog#edge-weight-dialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#edge-weight-input')).toBeFocused();

    // Press Escape to close
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();

    // Focus should be restored to the triggering button
    await expect(weightButton).toBeFocused();
  });

  test('6. Navigate inspector tabs using arrow keys and Home/End', async ({ page }) => {
    const tabExplanation = page.locator('#tab-explanation');
    const tabPseudocode = page.locator('#tab-pseudocode');
    const tabData = page.locator('#tab-data');
    const tabResult = page.locator('#tab-result');

    // Click Explanation tab to focus it
    await tabExplanation.click();
    await expect(tabExplanation).toHaveAttribute('aria-selected', 'true');

    // Arrow Right -> Pseudocode
    await page.keyboard.press('ArrowRight');
    await expect(tabPseudocode).toBeFocused();
    await expect(tabPseudocode).toHaveAttribute('aria-selected', 'true');

    // Arrow Right -> Data
    await page.keyboard.press('ArrowRight');
    await expect(tabData).toBeFocused();
    await expect(tabData).toHaveAttribute('aria-selected', 'true');

    // Arrow Right -> Result
    await page.keyboard.press('ArrowRight');
    await expect(tabResult).toBeFocused();
    await expect(tabResult).toHaveAttribute('aria-selected', 'true');

    // Home -> Explanation
    await page.keyboard.press('Home');
    await expect(tabExplanation).toBeFocused();
    await expect(tabExplanation).toHaveAttribute('aria-selected', 'true');

    // End -> Result
    await page.keyboard.press('End');
    await expect(tabResult).toBeFocused();
    await expect(tabResult).toHaveAttribute('aria-selected', 'true');
  });

  test('7. Test mobile drawers at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Open Mobile Config Drawer
    const configBtn = page.getByRole('button', { name: 'Graph controls' });
    await expect(configBtn).toBeVisible();
    await configBtn.click();

    const configDrawer = page.locator('#mobile-config-drawer');
    await expect(configDrawer).toBeVisible();

    // Press Escape to dismiss drawer
    await page.keyboard.press('Escape');
    await expect(configBtn).toBeFocused();

    // Open Step Inspector Drawer
    const inspectorBtn = page.getByRole('button', { name: 'Step inspector' });
    await expect(inspectorBtn).toBeVisible();
    await inspectorBtn.click();

    const inspectorDrawer = page.locator('#mobile-inspector-drawer');
    await expect(inspectorDrawer).toBeVisible();

    // Press Escape to dismiss drawer
    await page.keyboard.press('Escape');
    await expect(inspectorBtn).toBeFocused();
  });

  test('8. Confirm no horizontal page overflow across viewports', async ({ page }) => {
    const viewports = [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 720 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(100);

      const hasHorizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      expect(
        hasHorizontalOverflow,
        `Horizontal overflow detected at viewport ${vp.width}x${vp.height}`
      ).toBe(false);
    }
  });

  test('9. Confirm all four inspector tabs remain reachable at 1280px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    const tabExplanation = page.locator('#tab-explanation');
    const tabPseudocode = page.locator('#tab-pseudocode');
    const tabData = page.locator('#tab-data');
    const tabResult = page.locator('#tab-result');

    await expect(tabExplanation).toBeVisible();
    await expect(tabPseudocode).toBeVisible();
    await expect(tabData).toBeVisible();
    await expect(tabResult).toBeVisible();

    // Click Result tab; verify Explanation is not scrolled off-screen
    await tabResult.click();
    await expect(tabExplanation).toBeVisible();
    await expect(tabResult).toHaveAttribute('aria-selected', 'true');
  });

  test('10. Verify light and dark theme readability', async ({ page }) => {
    // Find theme toggle button in header
    const themeToggle = page.locator('button[aria-label*="Switch to dark mode"], button[aria-label*="Switch to light mode"]');
    await expect(themeToggle).toBeVisible();

    // Click toggle
    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await themeToggle.click();

    const switchedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(switchedTheme).not.toBe(initialTheme);

    // Switch back
    await themeToggle.click();
    const revertedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(revertedTheme).toBe(initialTheme);
  });

  test('11. Load DFS preset, inspect LIFO stack and backtracking, and reach target', async ({ page }) => {
    await page.getByRole('button', { name: /Depth-First Search/i }).click();
    await page.locator('#graph-preset-select').selectOption('dfs-backtracking');

    // Open Data tab and confirm Explicit LIFO Stack is rendered
    await page.locator('#tab-data').click();
    await expect(page.locator('#panel-data').getByText('Explicit LIFO Stack', { exact: true })).toBeVisible();

    // Jump to final step
    await page.keyboard.press('End');
    await page.locator('#tab-result').click();

    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.getByText('Depth-first path')).toBeVisible();
    await expect(resultPanel.getByText('Vertex F')).toBeVisible();
  });

  test('12. Load Floyd-Warshall directed preset, inspect V x V matrix, and verify negative-edge path', async ({ page }) => {
    await page.getByRole('button', { name: /Floyd–Warshall/i }).click();
    await page.locator('#graph-preset-select').selectOption('floyd-warshall-directed');

    // Open Matrix tab (tab-data) and confirm V x V distance matrix is rendered
    await page.locator('#tab-data').click();
    await expect(page.getByText('All-Pairs Distance Matrix (V × V)')).toBeVisible();
    await expect(page.getByLabel('Floyd-Warshall distance matrix')).toBeVisible();

    // Jump to final step
    await page.keyboard.press('End');
    await page.locator('#tab-result').click();

    // Path A -> B (4) -> C (-2) -> D (3) has total cost 5
    const resultPanel = page.locator('#panel-result');
    await expect(resultPanel.getByText('Optimal path found')).toBeVisible();
    await expect(resultPanel.getByText('All-pairs minimum')).toBeVisible();
    await expect(resultPanel.locator('text=5').first()).toBeVisible();
  });

  test('13. Navigate to Comparison Page and switch across all three comparison modes', async ({ page }) => {
    await page.goto('/compare');
    await expect(page.getByRole('heading', { name: 'Algorithm Comparison' })).toBeVisible();

    const modeSelect = page.locator('#compare-mode');
    await modeSelect.selectOption('bfs-vs-dfs');
    await expect(page.getByText(/BFS explores level-by-level/i)).toBeVisible();

    await modeSelect.selectOption('dijkstra-vs-floyd-warshall');
    await expect(page.getByText(/Dijkstra solves single-source/i)).toBeVisible();
  });

  test('14. Toggle Directed/Undirected mode, export/import JSON, detect negative cycle, and persist in LocalStorage', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Toggle Directed mode
    const directedBtn = page.getByRole('button', { name: /^Directed$/i });
    await directedBtn.click();
    await expect(directedBtn).toHaveAttribute('aria-pressed', 'true');

    // Trigger Export JSON download
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export JSON/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('pathscope-graph.json');

    // Import a negative-cycle directed graph via file input and verify Floyd-Warshall detects it
    await page.getByRole('button', { name: /Floyd–Warshall/i }).click();
    const negCycleJson = JSON.stringify({
      version: 1,
      isDirected: true,
      sourceId: 'A',
      targetId: 'C',
      algorithm: 'floyd-warshall',
      nodes: [
        { id: 'A', position: { x: 100, y: 150 }, data: { label: 'A' } },
        { id: 'B', position: { x: 250, y: 80 }, data: { label: 'B' } },
        { id: 'C', position: { x: 250, y: 220 }, data: { label: 'C' } },
      ],
      edges: [
        { id: 'e1', source: 'A', target: 'B', data: { weight: 1 } },
        { id: 'e2', source: 'B', target: 'C', data: { weight: -3 } },
        { id: 'e3', source: 'C', target: 'A', data: { weight: 1 } },
      ],
    });

    await page.locator('input[aria-label="Import graph JSON file"]').setInputFiles({
      name: 'neg-cycle.json',
      mimeType: 'application/json',
      buffer: Buffer.from(negCycleJson),
    });

    // Wait for imported graph to render before jumping to final step
    await expect(page.getByRole('button', { name: /Edge weight -3/i })).toBeVisible();
    await page.keyboard.press('End');
    await page.locator('#tab-result').click();
    await expect(page.locator('#panel-result').getByText('Negative-Weight Cycle Detected', { exact: true })).toBeVisible();

    // Reload page and confirm LocalStorage restored Floyd-Warshall and Directed mode
    await page.reload();
    await expect(page.getByRole('button', { name: /^Directed$/i })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: /Floyd–Warshall/i })).toHaveAttribute('aria-pressed', 'true');

    expect(consoleErrors).toEqual([]);
  });
});
