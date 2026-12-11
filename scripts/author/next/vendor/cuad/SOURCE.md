# CUAD sample

- Source: https://github.com/TheAtticusProject/cuad (CUADv1.json), revision and checksum in `clauses.json`.
- Licence status: CC-BY-4.0, stated in the dataset's own README and the Hugging Face card. Redistributed here with attribution.
- Attribution: Hendrycks, Burns, Chen, Ball, "CUAD: An Expert-Annotated NLP Dataset for Legal Contract Review" (NeurIPS 2021); contract text from SEC EDGAR, annotated by The Atticus Project.
- `extract.py` re-derives `clauses.json` and, with a third argument, `body.json` (hand-picked party-neutral clauses used as agreement body text), and with a fourth, `hosting.json` (one complete CUAD hosting agreement, parties renamed and signature block removed, the base of `amend_file`); the generator reads only the JSON.
