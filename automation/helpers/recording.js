// Device screen recording, started automatically before every test by wdio.conf.js.
async function startMobileRecording() {
  try {
    await driver.startRecordingScreen({
      // Android records at most 3 minutes per clip. Longer limits need ffmpeg on the PATH.
      timeLimit: process.env.DA_VIDEO_SECONDS || '180',
      // Low bit rate keeps recordings under the dashboard's 20 MB upload limit.
      bitRate: Number(process.env.DA_VIDEO_BITRATE || 500000),
    });
  } catch (e) {
    console.warn(`Screen recording could not start: ${e.message}`);
  }
}

module.exports = { startMobileRecording };
