"""Offline unit tests for the bounded legal-source adapter."""
import unittest

import legal_source_hunt as hunt


class HuntIntegrationTests(unittest.TestCase):
    def test_only_fully_verified_candidate_reaches_guarded_writer(self):
        from unittest.mock import patch
        archive_doc = {"identifier": "valid-film-2022", "title": "Valid Film", "year": "2022"}
        metadata = {
            "metadata": {
                "licenseurl": "https://creativecommons.org/licenses/by/4.0/",
                "year": "2022",
                "runtime": "01:25:00",
                "language": "English",
            },
            "files": [
                {"name": "feature.mp4", "format": "MPEG4",
                 "width": "1920", "height": "1080", "size": "5000000"}
            ],
        }

        def fake_json(url):
            if "/advancedsearch.php?" in url:
                return {"response": {"docs": [archive_doc]}}
            if "/metadata/valid-film-2022" in url:
                return metadata
            return None

        with (
            patch.object(hunt.core, "requests", object()),
            patch.object(hunt.core, "load_feed", return_value=([], set(), set())),
            patch.object(hunt, "_get_json", side_effect=fake_json),
            patch.object(hunt, "_head_ok", return_value=True),
            patch.object(hunt.core, "_write_feed") as writer,
        ):
            result = hunt.run(".", limit=1, dry_run=False)

        self.assertEqual(result, 0)
        writer.assert_called_once()
        written = writer.call_args.args[1]
        self.assertEqual(len(written), 1)
        self.assertEqual(written[0]["year"], 2022)
        self.assertEqual(written[0]["height"], 1080)
        self.assertEqual(written[0]["sourceLicense"], "CC-BY-4.0")
        self.assertEqual(written[0]["addedBy"], "ChatGPT")

    def test_no_writer_call_when_video_validation_fails(self):
        from unittest.mock import patch
        archive_doc = {"identifier": "bad-film-2021", "title": "Bad Film", "year": "2021"}
        metadata = {
            "metadata": {
                "licenseurl": "https://creativecommons.org/licenses/by/4.0/",
                "year": "2021",
                "runtime": "01:30:00",
            },
            "files": [
                {"name": "low.mp4", "format": "MPEG4",
                 "width": "640", "height": "360", "size": "1000"}
            ],
        }

        def fake_json(url):
            if "/advancedsearch.php?" in url:
                return {"response": {"docs": [archive_doc]}}
            if "/metadata/bad-film-2021" in url:
                return metadata
            return None

        with (
            patch.object(hunt.core, "requests", object()),
            patch.object(hunt.core, "load_feed", return_value=([], set(), set())),
            patch.object(hunt, "_get_json", side_effect=fake_json),
            patch.object(hunt.core, "_write_feed") as writer,
        ):
            result = hunt.run(".", limit=1, dry_run=False)

        self.assertEqual(result, 0)
        writer.assert_not_called()


class LicenseTests(unittest.TestCase):
    def test_accepts_explicit_cc_by(self):
        self.assertEqual(
            hunt._license({"licenseurl": "https://creativecommons.org/licenses/by/4.0/"}),
            "https://creativecommons.org/licenses/by/4.0/")

    def test_maps_license_to_catalog_schema(self):
        self.assertEqual(hunt._catalog_license_code(
            "https://creativecommons.org/licenses/by/4.0/"), "CC-BY-4.0")
        self.assertEqual(hunt._catalog_license_code(
            "https://creativecommons.org/licenses/by-sa/3.0/"), "CC-BY-SA-3.0")
        self.assertEqual(hunt._catalog_license_code(
            "https://creativecommons.org/publicdomain/zero/1.0/"), "CC0")
        self.assertEqual(hunt._catalog_license_code(
            "https://creativecommons.org/licenses/by-nc/4.0/"), "")

    def test_rejects_nc_nd_and_unknown_licenses(self):
        for url in (
            "https://creativecommons.org/licenses/by-nc-nd/4.0/",
            "https://creativecommons.org/licenses/by-nc/4.0/",
            "https://example.com/license",
            "https://creativecommons.org/licenses/by/4.0/?redirect=1",
        ):
            with self.subTest(url=url):
                self.assertEqual(hunt._license({"licenseurl": url}), "")

    def test_rejects_non_archive_urls(self):
        for url in (
            "http://archive.org/metadata/x",
            "https://archive.org.evil.example/metadata/x",
            "https://user:pass@archive.org/metadata/x",
            "https://127.0.0.1/metadata/x",
        ):
            with self.subTest(url=url):
                self.assertFalse(hunt._safe_archive_url(url))

    def test_accepts_archive_subdomain(self):
        self.assertTrue(hunt._safe_archive_url("https://ia801.archive.org/metadata/x"))

    def test_only_selects_verified_720p_mp4(self):
        files = [
            {"name": "low.mp4", "format": "MPEG4", "width": "640", "height": "360", "size": "1000"},
            {"name": "high.mkv", "format": "Matroska", "width": "1920", "height": "1080", "size": "2000"},
            {"name": "high.mp4", "format": "MPEG4", "width": "1920", "height": "1080", "size": "3000"},
            {"name": "nested/path.mp4", "format": "MPEG4", "width": "1920", "height": "1080", "size": "4000"},
        ]
        self.assertEqual(hunt._file_choice(files), "high.mp4")

    def test_preserves_actual_verified_dimensions(self):
        files = [
            {"name": "720.mp4", "format": "MPEG4", "width": "1280", "height": "720", "size": "3000"},
            {"name": "1080.mp4", "format": "MPEG4", "width": "1920", "height": "1080", "size": "5000"},
        ]
        self.assertEqual(hunt._file_details(files), {
            "name": "1080.mp4", "height": 1080, "width": 1920, "size": 5000})

    def test_duration_parser(self):
        self.assertEqual(hunt._duration_seconds("01:20:30"), 4830)
        self.assertEqual(hunt._duration_seconds(""), 0)
        self.assertEqual(hunt._duration_seconds("unknown"), 0)

    def test_search_range_is_2010_plus(self):
        from urllib.parse import parse_qs, urlparse
        query = parse_qs(urlparse(hunt._search_url()).query)["q"][0]
        self.assertIn("year:[2010 TO", query)


if __name__ == "__main__":
    unittest.main()
