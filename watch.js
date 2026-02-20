const chokidar = require('chokidar');
const fs = require('fs-extra');
const path = require('path');
const { buildHtml } = require('./build-html');

// Создаем папки
fs.ensureDirSync('./dist/img');
fs.ensureDirSync('./partials');

// Копируем все при старте
async function copyAll()
{
	// HTML с partials
	await buildHtml();

	// Изображения
	if (await fs.pathExists('./src/img'))
	{
		await fs.copy('./src/img', './dist/img');
		console.log('🖼️ Изображения скопированы');
	}

	// JavaScript
	if (await fs.pathExists('./src/js'))
	{
		await fs.copy('./src/js', './dist/js');
		console.log('📦 JavaScript скопирован');
	}

	console.log('✅ Начальное копирование завершено');
}

// Следим за всем
const watcher = chokidar.watch([
	'./src/**/*.html',
	'./partials/**/*.html',  // Следим за partials
	'./src/img/**/*.{jpg,jpeg,png,gif,svg,webp,ico}',
	'./src/js/**/*.js'
], {
	persistent: true,
	ignoreInitial: true
});

watcher
	.on('add', handleFile)
	.on('change', handleFile)
	.on('unlink', handleDelete);

async function handleFile(file)
{
	if (file.includes('/img/'))
	{
		// Изображение
		const relativePath = file.replace('src/img/', '');
		await fs.copy(file, `./dist/img/${ relativePath }`);
		console.log(`🖼️ Изображение: ${ relativePath }`);
	}
	else if (file.endsWith('.js') && file.includes('/js/'))
	{
		// JavaScript
		const relativePath = file.replace('src/js/', '');
		await fs.copy(file, `./dist/js/${ relativePath }`);
		console.log(`📦 JavaScript: ${ relativePath }`);
	}
	else if (file.endsWith('.html'))
	{
		// HTML или partial - пересобираем все HTML
		console.log(`📝 Изменение в: ${ file }, пересобираем HTML...`);
		await buildHtml();
		console.log('  ✅ HTML обновлен');
	}
}

async function handleDelete(file)
{
	if (file.includes('/img/'))
	{
		const relativePath = file.replace('src/img/', '');
		await fs.remove(`./dist/img/${ relativePath }`);
		console.log(`🗑️ Удалено изображение: ${ relativePath }`);
	} else if (file.includes('/js/'))
	{
		const relativePath = file.replace('src/js/', '');
		await fs.remove(`./dist/js/${ relativePath }`);
		console.log(`🗑️ Удален JS: ${ relativePath }`);
	} else if (file.endsWith('.html'))
	{
		// HTML или partial - пересобираем
		console.log(`📝 Удаление: ${ file }, пересобираем HTML...`);
		await buildHtml();
	}
}

copyAll();
console.log('👀 Слежение за файлами запущено...');
