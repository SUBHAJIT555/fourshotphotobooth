<?php
/**
 * Phone page for a scanned QR code.
 * /fourshot/i/{id} shows the collage and a Save button.
 * /fourshot/i.php?id={id}&raw=1 returns the JPEG itself.
 */

$requestUri = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = explode('/', trim(parse_url($requestUri, PHP_URL_PATH), '/'));

$id = null;
for ($i = 0; $i < count($pathParts) - 1; $i++) {
    if ($pathParts[$i] === 'i' && isset($pathParts[$i + 1])) {
        $id = $pathParts[$i + 1];
        break;
    }
}

if (!$id && isset($_GET['id'])) {
    $id = $_GET['id'];
}

$raw = isset($_GET['raw']) && $_GET['raw'] !== '' && $_GET['raw'] !== '0';

function fail(int $code, string $message, bool $raw): void
{
    http_response_code($code);
    if ($raw) {
        header('Content-Type: application/json');
        echo json_encode(['error' => $message]);
        exit();
    }

    header('Content-Type: text/html; charset=utf-8');
    $safe = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your photo</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FFF6EA;color:#4A0D10;font-family:sans-serif;padding:24px;text-align:center"><p>' . $safe . '</p></body></html>';
    exit();
}

if (!$id || !preg_match('/^[a-f0-9]{16}$/i', $id)) {
    fail(404, 'This photo link is not valid.', $raw);
}

$docRoot = rtrim(str_replace('\\', '/', $_SERVER['DOCUMENT_ROOT'] ?? ''), '/');
$appDir = $docRoot . '/fourshot';
$webBase = '/fourshot';
if (!is_dir($appDir)) {
    $appDir = rtrim(str_replace('\\', '/', __DIR__), '/');
    $scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
    $scriptDir = rtrim($scriptDir, '/');
    $webBase = ($scriptDir === '' || $scriptDir === '.') ? '' : $scriptDir;
}

$linkMapFile = $appDir . '/link-map.json';
if (!file_exists($linkMapFile)) {
    fail(404, 'This photo could not be found.', $raw);
}

$linkMap = json_decode(file_get_contents($linkMapFile), true);
if (!isset($linkMap[$id]['path'])) {
    fail(404, 'This photo could not be found.', $raw);
}

$relativePath = $linkMap[$id]['path'];
$candidates = [
    $appDir . $relativePath,
    __DIR__ . $relativePath,
];
$imagePath = null;
foreach ($candidates as $candidate) {
    if (is_file($candidate)) {
        $imagePath = $candidate;
        break;
    }
}

if ($imagePath === null) {
    fail(404, 'This photo could not be found.', $raw);
}

if ($raw) {
    $mimeType = mime_content_type($imagePath) ?: 'image/jpeg';
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, OPTIONS');
    header('Content-Type: ' . $mimeType);
    header('Content-Disposition: inline; filename="orange-beach.jpg"');
    header('Cache-Control: public, max-age=31536000, immutable');
    readfile($imagePath);
    exit();
}

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['SERVER_PORT']) && (string) $_SERVER['SERVER_PORT'] === '443')
    || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
$scheme = $https ? 'https://' : 'http://';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$imageUrl = $scheme . $host . $webBase . $relativePath;
$imageJson = json_encode($imageUrl, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
$imageAttr = htmlspecialchars($imageUrl, ENT_QUOTES, 'UTF-8');

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Your photo</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&display=swap" rel="stylesheet">
  <style>
    html, body { margin: 0; background: #FFF6EA; color: #4A0D10; font-family: Poppins, sans-serif; }
    body { min-height: 100dvh; display: flex; flex-direction: column; }
    main { flex: 1; display: flex; align-items: center; justify-content: center; padding: 28px 18px 8px; }
    img { width: min(88vw, 440px); height: auto; border-radius: 16px; box-shadow: 0 16px 28px rgba(74, 13, 16, 0.18); }
    .bar { padding: 16px 18px calc(18px + env(safe-area-inset-bottom)); }
    button { width: 100%; border: 0; border-radius: 999px; background: #FF5900; color: #fff; font: 700 18px/1 Poppins, sans-serif; padding: 16px 20px; }
    button:disabled { opacity: 0.65; }
    p { min-height: 1.2em; margin: 10px 0 0; text-align: center; font-size: 13px; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <img src="<?= $imageAttr ?>" alt="Your photo">
  </main>
  <div class="bar">
    <button type="button" id="save" disabled>Save photo</button>
    <p id="note">Preparing your photo…</p>
  </div>
  <script>
    const imageUrl = <?= $imageJson ?>;
    const button = document.getElementById("save");
    const note = document.getElementById("note");
    let photoFile = null;

    fetch(imageUrl)
      .then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.blob();
      })
      .then((blob) => {
        photoFile = new File([blob], "orange-beach.jpg", { type: "image/jpeg" });
        button.disabled = false;
        note.textContent = "";
      })
      .catch(() => {
        note.textContent = "Press and hold the photo, then tap Save Image.";
      });

    button.addEventListener("click", async () => {
      if (!photoFile) return;
      button.disabled = true;
      note.textContent = "";
      try {
        if (navigator.canShare && navigator.canShare({ files: [photoFile] })) {
          await navigator.share({ files: [photoFile], title: "Orange Beach" });
          note.textContent = "If your phone asks, tap Save Image.";
        } else {
          const url = URL.createObjectURL(photoFile);
          const link = document.createElement("a");
          link.href = url;
          link.download = "orange-beach.jpg";
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          note.textContent = "Saved. Look in your gallery or downloads.";
        }
      } catch (error) {
        if (!error || error.name !== "AbortError") {
          note.textContent = "Press and hold the photo, then tap Save Image.";
        }
      } finally {
        button.disabled = false;
      }
    });
  </script>
</body>
</html>
