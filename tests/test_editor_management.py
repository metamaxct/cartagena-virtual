from pathlib import Path
import json
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import editor_management as management


class ManagementTest(unittest.TestCase):
    def test_project(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder).resolve()
            (root / 'src').mkdir()
            for file in ('story-routes', 'story-expansion', 'guide-text', 'air-archive',
                         'beacons', 'chronicles-data', 'beacon-stories', 'story-cues'):
                shutil.copy(ROOT / 'src' / (file+'.js'), root / 'src')
            shutil.copytree(ROOT / 'assets/models', root / 'assets/models')
            draft = management.read_draft(root)
            record = {'title':'Visita', 'start':'2027-01-01', 'end':'2027-01-02', 'description':'Paseo'}
            self.assertTrue(management.record_valid(root,'events','visita',record))
            management.save(root,draft,{'section':'events','id':'visita','record':record})
            self.assertEqual(management.read_draft(root),draft)
            for key in ('teatro','per01','teatro'):
                management.publish(root,'beacons',key,{'x':1,'z':2,'name':'Balcón'})
            self.assertEqual(management.read_source(root,'src/guide-text.js').count('const editorBeacons'),1)
            model = json.loads((root / management.MANIFEST).read_text('utf-8'))[0]
            management.publish(root,'models',model.pop('id'),model)
            model['file']='../fuera.glb'
            self.assertFalse(management.record_valid(root,'models','conde',model))
            for category, file in [('cronica','chronicles-data'), ('especial','beacon-stories')]:
                item=management.source_json(root,'src/'+file+'.js')[0]['stops'][0]
                self.assertTrue(management.check_target(root,'media',category+':'+item['id']+':foto:1',{}))
            with self.assertRaises(ValueError):
                management.publish(root,'routes','leyendas',{'name':'Leyendas','order':['punica']})


if __name__ == '__main__':
    unittest.main()
