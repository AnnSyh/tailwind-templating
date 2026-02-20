const fs = require('fs-extra');
const path = require('path');
const { buildHtml } = require('./build-html');

// Функция для копирования папки
function copyFolderSync(from, to)
{
	// Создаем папку назначения
	if (!fs.existsSync(to))
	{
		fs.mkdirSync(to, { recursive: true });
	}

	// Читаем содержимое исходной папки
	const files = fs.readdirSync(from);

	files.forEach(file =>
	{
		const fromPath = path.join(from, file);
		const toPath = path.join(to, file);

		const stat = fs.statSync(fromPath);

		if (stat.isFile())
		{
			// Копируем файл
			fs.copyFileSync(fromPath, toPath);
			console.log(`  📄 Файл: ${ file }`);
		} else if (stat.isDirectory())
		{
			// Рекурсивно копируем подпапку
			copyFolderSync(fromPath, toPath);
		}
	});
}

async function build()
{
	console.log('🚀 Начинаем сборку...');

	// 1. Создаем папки
	await fs.ensureDir('./dist');
	await fs.ensureDir('./dist/css');

	// 2. Собираем HTML с partials
	await buildHtml();

	// 3. Копируем изображения
	console.log('🖼️ Копируем изображения...');
	if (await fs.pathExists('./img'))
	{
		await fs.ensureDir('./dist/img');
		copyFolderSync('./img', './dist/img');
		console.log('  ✅ Изображения скопированы');
	} else
	{
		console.log('  ❌ Папка ./img не найдена!');
	}

	// 4. Копируем JavaScript
	console.log('📦 Копируем JavaScript...');
	if (await fs.pathExists('./src/js'))
	{
		await fs.ensureDir('./dist/js');
		copyFolderSync('./src/js', './dist/js');
		console.log('  ✅ JavaScript скопирован');
	} else
	{
		console.log('  ❌ Папка ./src/js не найдена!');
	}

	console.log('✅ Готово!');
}

// Запускаем сборку
if (require.main === module)
{
	build().catch(console.error);
}

module.exports = { build };
