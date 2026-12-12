# MathTutorBench / StepVerify sample

- Items: https://huggingface.co/datasets/eth-nlped/stepverify at revision c80445dd89bb21fab744d6284ea28a2e0cf5791b
  (`stepverify.json`; Daheim et al., "Stepwise Verification and Remediation of Student Reasoning Errors with Large Language Model Tutors", arXiv:2407.09136).
- Task definition: https://github.com/eth-lre/mathtutorbench at 6faed173ec2bef55cb899b2a3e0f93982f9cb176 (`mistake_location` task).
- Licence status: CC-BY-SA-4.0 (share-alike), treated as such. The dataset card declares none. The MathTutorBench repo README states Creative Commons Attribution-ShareAlike 4.0
  (SPDX `CC-BY-SA-4.0`; its badge says CC BY 4.0, the text says BY-SA). We treat the items as CC-BY-SA-4.0: they are redistributed
  here publicly with this attribution and under the same terms. The problems derive from GSM8K (MIT).
- Sample: `sample.json`, 16 items: 8 teacher-annotated erroneous student solutions (first-error `incorrect_index`, 0-based as in the source,
  one per error category first) and 8 reference solutions (no error, label -1; MathTutorBench builds its no-error arm the same way).
  The trailing final-answer line is dropped, as MathTutorBench does. Drawn by `../sample-firsterror.ts`, seeded.
