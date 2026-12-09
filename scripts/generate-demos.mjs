/**
 * @file Совместимая точка входа для старой команды генерации кейсов.
 *
 * Полная сборка находится в build.mjs; этот файл только запускает её, чтобы не поддерживать
 * второй генератор HTML.
 */
// Compatibility entry point; all pages and language assets now share one build.
import './build.mjs';
