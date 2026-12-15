"""Offline regression tests for the PeerTube legal-source adapter."""
import unittest
import peertube_source_hunt as hunt


class PeerTubeValidationTests(unittest.TestCase):
    def test_only_explicit_reusable_builtin_licences(self):
        self.assertIn("Attribution", hunt._license({"licence":{"label":"Attribution"}})[0])
        self.assertIn("ShareAlike", hunt._license({"licence":{"label":"Attribution - Share Alike"}})[0])
        self.assertIn("Public Domain", hunt._license({"licence":{"label":"Public Domain"}})[0])
        for label in ("", "Attribution - NonCommercial", "Attribution - NoDerivatives", "unknown"):
            self.assertIsNone(hunt._license({"licence":{"label":label}}))

    def test_rejects_unapproved_instances(self):
        self.assertEqual(hunt._instance("https://peer.tube"), "https://peer.tube")
        self.assertEqual(hunt._instance("https://framatube.org"), "https://framatube.org")
        for url in ("http://peer.tube", "https://evil.example", "https://peer.tube.evil.example",
                    "https://user:pass@peer.tube", "https://peer.tube:444"):
            self.assertEqual(hunt._instance(url), "")

    def test_media_url_must_remain_on_instance_host(self):
        self.assertTrue(hunt._safe_url("https://peer.tube/download/abc", "https://peer.tube"))
        self.assertTrue(hunt._safe_url("https://cdn.peer.tube/download/abc", "https://peer.tube"))
        self.assertFalse(hunt._safe_url("https://evil.example/file.mp4", "https://peer.tube"))
        self.assertFalse(hunt._safe_url("http://peer.tube/file.mp4", "https://peer.tube"))

    def test_requires_hd_downloadable_video(self):
        valid = {"width":1920,"height":1080,"size":1234,
                 "fileDownloadUrl":"https://peer.tube/download/abc"}
        self.assertEqual(hunt._source_file(valid,"https://peer.tube")["height"],1080)
        for source in (
            {"width":640,"height":360,"size":1234,"fileDownloadUrl":"https://peer.tube/x"},
            {"width":1920,"height":1080,"size":0,"fileDownloadUrl":"https://peer.tube/x"},
            {"width":1920,"height":1080,"size":1234,"fileDownloadUrl":"https://evil.example/x"},
        ):
            self.assertIsNone(hunt._source_file(source,"https://peer.tube"))

    def test_public_file_list_selects_best_downloadable_resolution(self):
        files = [
            {"width":1280,"height":720,"size":500,"fileDownloadUrl":"https://peer.tube/720.mp4","hasVideo":True},
            {"width":1920,"height":1080,"size":1000,"fileDownloadUrl":"https://peer.tube/1080.mp4","hasVideo":True},
            {"width":1920,"height":1080,"size":1200,"fileDownloadUrl":"https://peer.tube/audio.mp4","hasVideo":False},
            {"width":3840,"height":2160,"size":2000,"fileDownloadUrl":"https://evil.example/bad.mp4","hasVideo":True},
        ]
        selected = hunt._best_public_file(files, "https://peer.tube")
        self.assertEqual(selected["url"], "https://peer.tube/1080.mp4")
        self.assertEqual(selected["height"], 1080)

    def test_year_and_runtime_gates(self):
        self.assertEqual(hunt._year({"originallyPublishedAt":"2021-01-01T00:00:00Z"}),2021)
        self.assertEqual(hunt._year({"publishedAt":"2018-01-01T00:00:00Z"}),0)
        self.assertEqual(hunt._year({"publishedAt":"unknown"}),0)
        self.assertGreaterEqual(hunt.MIN_RUNTIME,4200)

    def test_search_video_requires_direct_details(self):
        from unittest.mock import patch
        video = {"uuid":"id-1","name":"Sample feature film","originallyPublishedAt":"2021-01-01",
                 "duration":5400,"isLive":False,"downloadEnabled":True}
        detail = {"downloadEnabled":True,"licence":{"label":"Attribution"},
                  "files":[{"width":1920,"height":1080,"size":1000,
                            "fileDownloadUrl":"https://peer.tube/download/id-1","hasVideo":True}]}
        calls=[]
        def fake_json(url, instance):
            calls.append(url)
            if "/api/v1/search/videos?" in url: return {"data":[video]}
            if url.endswith("/api/v1/videos/id-1"): return detail
            return None
        with patch.object(hunt.core,"requests",object()), \
             patch.object(hunt.core,"load_feed",return_value=([],set(),set())), \
             patch.object(hunt,"_json",side_effect=fake_json), \
             patch.object(hunt,"_head",return_value=True), \
             patch.object(hunt.core,"_write_feed") as writer:
            result=hunt.run(".",limit=1,instances=["https://peer.tube"])
        self.assertEqual(result,0)
        writer.assert_called_once()
        self.assertEqual(writer.call_args.args[1][0]["year"],2021)
        self.assertEqual(writer.call_args.args[1][0]["addedBy"],"ChatGPT")

    def test_failed_direct_media_validation_never_writes(self):
        from unittest.mock import patch
        video = {"uuid":"id-2","name":"Feature film","originallyPublishedAt":"2021-01-01","duration":5400}
        detail = {"downloadEnabled":True,"licence":{"label":"Attribution"},
                  "files":[{"width":640,"height":360,"size":1000,
                            "fileDownloadUrl":"https://peer.tube/download/id-2","hasVideo":True}]}
        def fake_json(url, instance):
            if "/api/v1/search/videos?" in url: return {"data":[video]}
            if url.endswith("/api/v1/videos/id-2"): return detail
            return None
        with patch.object(hunt.core,"requests",object()), \
             patch.object(hunt.core,"load_feed",return_value=([],set(),set())), \
             patch.object(hunt,"_json",side_effect=fake_json), \
             patch.object(hunt.core,"_write_feed") as writer:
            self.assertEqual(hunt.run(".",limit=1,instances=["https://peer.tube"]),0)
        writer.assert_not_called()


if __name__ == "__main__":
    unittest.main()
