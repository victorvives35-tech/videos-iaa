"""Adapter slot for image-to-video services (Veo, Kling, Runway...).
Implement render(job) to upload job["image"] with a motion prompt and save the returned
clip to job["out"] (silent mp4, project resolution/fps, job["dur"] seconds)."""
import os
from studio.providers import NotConfigured


class ExternalVideo:
    def __init__(self, cfg, opts):
        if not os.environ.get(opts.get("api_key_env", "VIDEO_API_KEY")):
            raise NotConfigured("No image-to-video API key configured (VIDEO_API_KEY). "
                                "Veo/Kling access is a paid service; the local 'parallax' engine is used instead.")
        raise NotConfigured("Add your vendor's API calls in studio/providers/motion_external.py")
